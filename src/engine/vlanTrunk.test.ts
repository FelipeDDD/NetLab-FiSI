import { expect, it } from 'vitest';
import { PacketCapture } from '../packetCapture';
import { createDevice } from './factory';
import { BROADCAST_MAC, parseCidr } from './ip';
import { Host, type IcmpEvent, type IpDevice } from './ipdevice';
import { Network } from './network';
import { restoreNetwork, serializeNetwork } from './serialize';
import { SwitchDevice } from './switch';
import type { EthernetFrame } from './types';

function topology() {
  const net = new Network();
  const switchAt = (id: string) => createDevice(net, 'switch', { id }) as SwitchDevice;
  const left = switchAt('SW1'), right = switchAt('SW2');
  const hosts = [left, left, right, right].map((sw, index) => {
    const host = createDevice(net, 'host', { id: 'PC' + (index + 1) }) as Host;
    host.interfaces[0].ip = parseCidr('192.0.2.' + (index + 1) + '/24');
    const port = net.connect(host.id, sw.id).b;
    sw.setAccessVlan(port.name, index % 2 === 0 ? 10 : 20);
    return host;
  });
  net.connect(left.id, right.id, { aIface: 'eth2', bIface: 'eth2' });
  for (const sw of [left, right]) sw.setTrunk('eth2', { allowedVlans: [10, 20] });
  return { net, left, right, hosts };
}

function ping(net: Network, from: Host, to: Host) {
  const events: IcmpEvent[] = [], id = from.allocIcmpId();
  from.onIcmp(id, event => events.push(event));
  const target = to.interfaces[0].ip!.addr;
  expect(from.sendEcho(target, id, 1)).toBeNull();
  net.scheduler.advanceTo(net.now + 10_000);
  return events.some(event => event.type === 'reply' && event.from === target);
}

function arp(from: IpDevice, to: IpDevice, dstMac = BROADCAST_MAC): EthernetFrame {
  const src = from.interfaces[0];
  return { srcMac: src.mac, dstMac, payload: { kind: 'arp', op: 'request',
    senderIp: src.ip!.addr, senderMac: src.mac, targetIp: to.interfaces[0].ip!.addr, targetMac: null } };
}

it('captures the same ARP request on three actual links, with a VID only between switches', () => {
  const { net, hosts: [pc1, , pc3] } = topology();
  const capture = new PacketCapture(() => {});
  const payloads: EthernetFrame['payload'][] = [];
  capture.start();
  net.onWireTransfer = (transfer, context, trace) => {
    capture.observe(transfer, context, trace?.parentTransferId, trace);
    if (context.frame.payload.kind === 'arp' && context.frame.payload.op === 'request') payloads.push(context.frame.payload);
  };
  expect(ping(net, pc1, pc3)).toBe(true);
  capture.stop();
  const requests = capture.state.records.filter(({ frame }) => frame.payload.kind === 'arp' && frame.payload.op === 'request');
  expect(requests.map(r => [r.fromDeviceId, r.toDeviceId, r.frame.vlanTag?.vid])).toEqual([
    ['PC1', 'SW1', undefined], ['SW1', 'SW2', 10], ['SW2', 'PC3', undefined],
  ]);
  expect(requests.map(r => r.parentTransferId)).toEqual([undefined, requests[0].id, requests[1].id]);
  expect(payloads).toHaveLength(3);
  expect(payloads.every(payload => payload === payloads[0])).toBe(true);
});

it('passes real echoes both ways within VLANs and isolates hosts in the same IP subnet across VLANs', () => {
  const { net, hosts } = topology();
  for (const [a, b] of [[0, 2], [2, 0], [1, 3], [3, 1]]) expect(ping(net, hosts[a], hosts[b])).toBe(true);
  for (const [a, b] of [[0, 3], [3, 0], [1, 2], [0, 1]]) expect(ping(net, hosts[a], hosts[b])).toBe(false);
});

it('floods unknown unicast on eligible ports only and sends learned unicast solely to its port', () => {
  const { net, left, hosts: [pc1, , pc3] } = topology();
  const extra = createDevice(net, 'host');
  const extraPort = net.connect(left.id, extra.id).a;
  left.setAccessVlan(extraPort.name, 10);
  const frame = arp(pc1, pc3, pc3.interfaces[0].mac);
  const outputs: [string, number | undefined][] = [];
  net.onWireTransfer = (t, { frame: observed }) => {
    if (t.fromDeviceId === left.id && observed.payload === frame.payload) outputs.push([t.toDeviceId, observed.vlanTag?.vid]);
  };
  pc1.interfaces[0].send(frame);
  net.scheduler.advanceTo(2000);
  expect(outputs).toEqual([['SW2', 10], [extra.id, undefined]]);
  expect(left.macTable.get('10|' + frame.dstMac)).toBe(left.interfaces[2]);
  outputs.length = 0;
  pc1.interfaces[0].send(frame);
  net.scheduler.advanceTo(4000);
  expect(outputs).toEqual([['SW2', 10]]);
  expect(frame).not.toHaveProperty('vlanTag');
});

it('drops disallowed VLANs separately at ingress and egress, before learning at the receiving switch', () => {
  const { net, left, right, hosts: [pc1, , pc3] } = topology();
  right.setTrunk('eth2', { allowedVlans: [20] });
  const crossed: number[] = [];
  net.onWireTransfer = (t, { frame }) => { if (t.fromDeviceId === left.id && t.toDeviceId === right.id) crossed.push(frame.vlanTag!.vid); };
  expect(ping(net, pc1, pc3)).toBe(false);
  expect(crossed).toContain(10);
  expect(right.macTable.size).toBe(0);
  crossed.length = 0;
  left.setTrunk('eth2', { allowedVlans: [] });
  expect(ping(net, pc1, pc3)).toBe(false);
  expect(crossed).toEqual([]);
});

it('emits native traffic untagged and classifies it independently at the peer', () => {
  const { net, left, right, hosts: [pc1, pc2, pc3, pc4] } = topology();
  left.setTrunk('eth2', { allowedVlans: [10, 20], nativeVlan: 10 });
  const tags: (number | undefined)[] = [];
  net.onWireTransfer = (t, { frame }) => { if (t.fromDeviceId === left.id && t.toDeviceId === right.id) tags.push(frame.vlanTag?.vid); };
  expect(ping(net, pc1, pc3)).toBe(false); // Peer has no native VLAN.
  expect(tags.length).toBeGreaterThan(0);
  expect(new Set(tags)).toEqual(new Set([undefined]));
  expect(right.macTable.size).toBe(0);
  right.setTrunk('eth2', { allowedVlans: [10, 20], nativeVlan: 10 });
  expect(ping(net, pc1, pc3)).toBe(true);
  expect(ping(net, pc2, pc4)).toBe(true);
  expect(tags).toContain(20);
  right.setTrunk('eth2', { allowedVlans: [10, 20], nativeVlan: 20 });
  expect(ping(net, pc1, pc4)).toBe(true); // Deliberate native VLAN mismatch.
  expect(right.macTable.get('20|' + pc1.interfaces[0].mac)).toBe(right.interfaces[2]);
});

it('separates identical MACs, accepts explicit native VID and rejects tagged access ingress and invalid VIDs', () => {
  const { right, hosts: [pc1, , pc3] } = topology();
  const frame = arp(pc1, pc3), uplink = right.interfaces[2];
  right.setTrunk(uplink.name, { allowedVlans: [10, 20], nativeVlan: 10 });
  for (const vid of [0, -1, 4095, 1.5, 30]) right.receiveFrame(uplink, { ...frame, vlanTag: { vid } });
  right.receiveFrame(right.interfaces[0], { ...frame, vlanTag: { vid: 10 } });
  expect(right.macTable.size).toBe(0);
  for (const vid of [10, 20]) right.receiveFrame(uplink, { ...frame, vlanTag: { vid } });
  expect([...right.macTable]).toEqual([['10|' + frame.srcMac, uplink], ['20|' + frame.srcMac, uplink]]);
  right.setAccessVlan(uplink.name, 1);
  expect(right.trunkOf(uplink.name)).toBeUndefined();
  expect(right.macTable.size).toBe(0);
});

it.each(['host', 'router'] as const)('a directly connected %s ignores tagged ARP and IPv4 even for its own IP/MAC', kind => {
  const { net, left, hosts: [pc1] } = topology();
  const device = createDevice(net, kind) as IpDevice;
  device.interfaces[0].ip = parseCidr('192.0.2.90/24');
  const port = net.connect(left.id, device.id).a;
  left.setTrunk(port.name, { allowedVlans: [10] });
  const seen: EthernetFrame[] = [], replies: EthernetFrame[] = [];
  net.onWireTransfer = (t, { frame }) => {
    if (t.toDeviceId === device.id) seen.push(frame);
    if (t.fromDeviceId === device.id) replies.push(frame);
  };
  const request = arp(pc1, device);
  pc1.interfaces[0].send(request);
  pc1.interfaces[0].send({ ...request, dstMac: device.interfaces[0].mac, payload: {
    kind: 'ipv4', src: pc1.interfaces[0].ip!.addr, dst: device.interfaces[0].ip!.addr, ttl: 64,
    l4: { kind: 'icmp', msg: { type: 'echo-request', id: 1, seq: 1 } },
  } });
  net.scheduler.advanceTo(5000);
  expect(seen.map(f => [f.payload.kind, f.vlanTag?.vid])).toEqual([['arp', 10], ['ipv4', 10]]);
  expect(device.arpTable.size).toBe(0);
  expect(replies).toEqual([]);
});

it('round trips v1 trunk configuration and forwards after restoring, with cold MAC tables', () => {
  const { net, left, hosts: [pc1, , pc3] } = topology();
  left.setTrunk('eth7', { allowedVlans: [4094, 1], nativeVlan: 1 });
  expect(left.portChangeError(-1)).toBeTruthy();
  expect(ping(net, pc1, pc3)).toBe(true);
  const save = serializeNetwork(net, {});
  expect(save.version).toBe(1);
  expect(save.devices.find(d => d.id === left.id)?.trunks?.eth7).toEqual({ allowedVlans: [1, 4094], nativeVlan: 1 });
  const restored = restoreNetwork(JSON.parse(JSON.stringify(save)));
  expect(serializeNetwork(restored, {})).toEqual(save);
  expect((restored.devices.get(left.id) as SwitchDevice).macTable.size).toBe(0);
  expect(ping(restored, restored.devices.get(pc1.id) as Host, restored.devices.get(pc3.id) as Host)).toBe(true);
});

it('keeps configuration changes atomic and preserves unrelated learning', () => {
  const { net, left, hosts: [pc1, , pc3] } = topology();
  expect(ping(net, pc1, pc3)).toBe(true);
  const pc3Key = '10|' + pc3.interfaces[0].mac;
  const vids = [20, 10];
  left.setTrunk('eth2', { allowedVlans: vids });
  vids.length = 0;
  expect(left.macTable.get(pc3Key)).toBe(left.interfaces[2]);
  expect(() => left.setTrunk('eth2', { allowedVlans: [10], nativeVlan: 20 })).toThrow();
  expect(left.trunkOf('eth2')).toEqual({ allowedVlans: [10, 20] });
  left.setTrunk('eth2', { allowedVlans: [20] });
  expect(left.macTable.has(pc3Key)).toBe(false);
  expect(left.macTable.get('10|' + pc1.interfaces[0].mac)).toBe(left.interfaces[0]);
});

it('passes tags transparently through a Modem Bridge between switches', () => {
  const { net, left, right, hosts: [pc1, , pc3] } = topology();
  net.disconnect(left.interfaces[2].link!.id);
  const modem = createDevice(net, 'modem') as SwitchDevice;
  net.connect(left.id, modem.id, { aIface: 'eth2' });
  net.connect(modem.id, right.id, { bIface: 'eth2' });
  const frames: EthernetFrame[] = [];
  const request = arp(pc1, pc3);
  net.onWireTransfer = (t, { frame }) => {
    if ((t.fromDeviceId === left.id || t.fromDeviceId === modem.id) && frame.payload === request.payload) frames.push(frame);
  };
  pc1.interfaces[0].send(request);
  net.scheduler.advanceTo(2000);
  expect(frames).toHaveLength(2);
  expect(frames[0].vlanTag?.vid).toBe(10);
  expect(frames[1]).toBe(frames[0]);
  expect(modem.macTable.size).toBe(0);
  expect(ping(net, pc1, pc3)).toBe(true);
});

it.each(['ap', 'modem'] as const)('rejects trunk configuration on %s and keeps its v1 save unchanged', kind => {
  const net = new Network(), device = createDevice(net, kind) as SwitchDevice;
  expect(() => device.setTrunk('eth0', { allowedVlans: [10] })).toThrow();
  const saved = serializeNetwork(net, {});
  expect(saved.devices[0]).not.toHaveProperty('trunks');
  saved.devices[0].trunks = { eth0: { allowedVlans: [10] } };
  expect(() => restoreNetwork(saved)).toThrow(/trunk/);
});

it.each([
  { eth2: { allowedVlans: [4095] } }, { eth2: { allowedVlans: [10, 10] } },
  { eth2: { allowedVlans: [10], nativeVlan: 20 } }, { eth9: { allowedVlans: [] } },
  { eth0: { allowedVlans: [10] } }, // Already configured as Access.
])('rejects invalid or ambiguous saved trunk settings (%#)', trunks => {
  const file = serializeNetwork(topology().net, {});
  Object.assign(file.devices[0], { trunks });
  expect(() => restoreNetwork(file)).toThrow(/VLAN/);
});
