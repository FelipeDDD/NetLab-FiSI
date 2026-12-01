import { Device, NetInterface } from './device';
import type { Network } from './network';
import type { EthernetFrame } from './types';
import { BROADCAST_MAC } from './ip';
import type { ScheduledEvent } from './scheduler';
import { WIFI_RANGE } from './wirelessRange';
import { validTrunk, validVid, samePortVlan, type PortVlan, type TrunkConfig } from './vlan';

export const MAC_AGE_MS = 300_000;

export const CUSTOM_SWITCH_PORTS = { min: 1, max: 24, default: 8 } as const;

export type ModemColor = 'white' | 'dark';
interface ModemPortTraffic {
  received: number;
  forwarded: number;
  disconnected: number;
  unavailable: number;
}

// Port policy belongs to the bridge. Only the Ethernet header travels on the wire.
export class SwitchDevice extends Device {
  modemColor: ModemColor = 'white';
  readonly kind: 'switch' | 'ap' | 'modem';
  private readonly bridgeTraffic = new Map<NetInterface, ModemPortTraffic>();
  // MAC table keys are "vlan|mac" so identical MACs stay separated per VLAN.
  macTable = new Map<string, NetInterface>();
  private learnedAt = new Map<string, number>();
  private agingEvent: ScheduledEvent | null = null;

  override invalidateInterface(iface: NetInterface): void {
    for (const [key, port] of this.macTable) if (port === iface) { this.macTable.delete(key); this.learnedAt.delete(key); }
    if (!this.learnedAt.size && this.agingEvent) {
      this.network.scheduler.cancel(this.agingEvent); this.agingEvent = null;
    }
  }

  private ageMacs(): void {
    for (const [key, time] of this.learnedAt) {
      const port = this.macTable.get(key);
      if (!port || !this.interfaces.includes(port) || !port.up || !port.link ||
          this.network.links.get(port.link.id) !== port.link || this.network.now - time >= MAC_AGE_MS) {
        this.macTable.delete(key); this.learnedAt.delete(key);
      }
    }
  }

  private scheduleAging(): void {
    if (this.agingEvent || !this.learnedAt.size || this.disposed) return;
    const next = Math.min(...this.learnedAt.values()) + MAC_AGE_MS;
    this.agingEvent = this.schedule(Math.max(0, next - this.network.now), () => {
      this.agingEvent = null; this.ageMacs(); this.scheduleAging();
    });
  }
  vlans = new Map<string, number>();
  private readonly trunks = new Map<string, TrunkConfig>();

  constructor(network: Network, id: string, name: string, kind: 'switch' | 'ap' | 'modem' = 'switch', ports: number = CUSTOM_SWITCH_PORTS.default) {
    super(network, id, name);
    if (kind === 'modem' && ports !== 2) throw new Error('Modem requires two Ethernet ports');
    if (kind === 'switch' && (!Number.isInteger(ports) || ports < CUSTOM_SWITCH_PORTS.min || ports > CUSTOM_SWITCH_PORTS.max)) throw new Error('Invalid switch capacity');
    this.kind = kind;
    this.addInterfaces('eth', ports);
    if (kind === 'modem') {
      for (const iface of this.interfaces) {
        this.bridgeTraffic.set(iface, { received: 0, forwarded: 0, disconnected: 0, unavailable: 0 });
      }
    }
  }

  modemPortTraffic(iface: NetInterface): Readonly<ModemPortTraffic> | undefined {
    return this.bridgeTraffic.get(iface);
  }

  portVlan(portName: string): PortVlan {
    return this.kind === 'modem' ? 1 : this.trunks.get(portName) ?? this.vlans.get(portName) ?? 1;
  }

  vlanOf(portName: string): number | undefined {
    const config = this.portVlan(portName);
    return typeof config === 'number' ? config : undefined;
  }

  sameAccessVlan(first: string, second: string): boolean {
    const vlan = this.vlanOf(first);
    return vlan !== undefined && vlan === this.vlanOf(second);
  }

  override freeInterface(peer?: Device): NetInterface | null {
    if (this.kind !== 'switch' || !peer || peer.kind === 'modem') return super.freeInterface();
    const free = this.interfaces.filter(port => port.medium === 'ethernet' && !port.link);
    if (peer.kind === 'switch') return free.find(port => this.trunks.has(port.name)) ?? free[0] ?? null;
    return free.find(port => !this.trunks.has(port.name)) ?? null;
  }

  setPortVlanConfig(portName: string, config: PortVlan): void {
    if (typeof config === 'number') this.setAccessVlan(portName, config);
    else this.setTrunk(portName, config);
  }

  trunkOf(portName: string): TrunkConfig | undefined {
    return this.trunks.get(portName);
  }

  setTrunk(portName: string, config: TrunkConfig): void {
    const port = this.getInterface(portName);
    if (this.kind !== 'switch' || !port || port.medium !== 'ethernet' || !validTrunk(config)) {
      throw new Error('Invalid VLAN trunk: ' + portName);
    }
    const allowedVlans = Object.freeze([...config.allowedVlans].sort((a, b) => a - b));
    const next = Object.freeze({ allowedVlans, ...(config.nativeVlan === undefined ? {} : { nativeVlan: config.nativeVlan }) });
    if (samePortVlan(this.portVlan(portName), next)) return;
    this.vlans.delete(portName);
    this.trunks.set(portName, next);
    this.invalidateInterface(port);
  }

  setAccessVlan(portName: string, vid: number): void {
    const port = this.getInterface(portName);
    if (!port || !validVid(vid)) throw new Error('Invalid access VLAN: ' + portName);
    if (!this.trunks.has(portName) && this.vlanOf(portName) === vid) return;
    this.trunks.delete(portName);
    if (vid === 1) this.vlans.delete(portName); else this.vlans.set(portName, vid);
    this.invalidateInterface(port);
  }

  // Capacity policy is separate from forwarding; APs remain fixed-capacity.
  portChangeError(delta: 1 | -1): string | null {
    if (this.disposed || this.kind !== 'switch') return 'Portanzahl ist nicht anpassbar.';
    if (delta === 1) return this.interfaces.length >= CUSTOM_SWITCH_PORTS.max ? 'Maximal 24 Ports.' : null;
    if (this.interfaces.length <= CUSTOM_SWITCH_PORTS.min) return 'Mindestens ein Port muss bleiben.';
    const port = this.interfaces[this.interfaces.length - 1];
    if (port.link || [...this.network.links.values()].some(l => l.a === port || l.b === port)) return `${port.name}: Kabel zuerst entfernen.`;
    if (this.trunks.has(port.name) || this.vlanOf(port.name) !== 1) return `${port.name}: VLAN zuerst auf 1 setzen.`;
    if (!port.up) return `${port.name}: Admin zuerst auf UP setzen.`;
    if (port.ip || port.ipv4Mode !== 'unconfigured' || port.gateway !== null || port.dns !== null || port.dhcpLease || port.cancelDhcp) return `${port.name}: IP-Konfiguration oder DHCP-Zustand vorhanden.`;
    return null;
  }

  addPort(mac?: string): NetInterface {
    const error = this.portChangeError(1);
    if (error) throw new Error(error);
    const name = `eth${this.interfaces.length}`;
    if (this.getInterface(name)) throw new Error('Portname bereits vorhanden.');
    if (mac && (!/^([\da-f]{2}:){5}[\da-f]{2}$/i.test(mac) || [...this.network.devices.values()].some(d => d.interfaces.some(i => i.mac.toLowerCase() === mac.toLowerCase())))) throw new Error('MAC-Adresse bereits belegt oder ungültig.');
    const port = new NetInterface(this, name, mac ?? this.network.nextMac());
    this.interfaces.push(port);
    return port;
  }

  removeLastPort(): NetInterface {
    const error = this.portChangeError(-1);
    if (error) throw new Error(error);
    const port = this.interfaces.pop()!;
    this.invalidateInterface(port);
    this.vlans.delete(port.name);
    return port;
  }

  receiveFrame(iface: NetInterface, frame: EthernetFrame): void {
    if (this.disposed || !iface.up || !this.interfaces.includes(iface)) return;
    if (this.kind === 'modem') {
      const incoming = this.bridgeTraffic.get(iface)!;
      const outgoing = this.interfaces[iface === this.interfaces[0] ? 1 : 0];
      incoming.received++;
      if (!outgoing.link) {
        incoming.disconnected++;
        this.network.packetTrace?.decision(frame.payload, this.id, { kind: 'drop', reason: 'linkDown', detail: outgoing.name });
      }
      else if (outgoing.send(frame)) this.bridgeTraffic.get(outgoing)!.forwarded++;
      else incoming.unavailable++;
      return;
    }
    const vlan = this.ingressVlan(iface, frame);
    if (vlan === undefined) return;
    this.ageMacs();
    this.macTable.set(`${vlan}|${frame.srcMac}`, iface);
    this.learnedAt.set(`${vlan}|${frame.srcMac}`, this.network.now);
    this.scheduleAging();
    const out = frame.dstMac === BROADCAST_MAC ? undefined : this.macTable.get(`${vlan}|${frame.dstMac}`);
    if (out) {
      if (out !== iface) this.sendOnVlan(out, vlan, frame);
    } else {
      for (const port of this.interfaces) {
        if (port !== iface && port.link) this.sendOnVlan(port, vlan, frame);
      }
    }
  }

  private ingressVlan(port: NetInterface, frame: EthernetFrame): number | undefined {
    const trunk = this.trunks.get(port.name);
    if (frame.vlanTag === undefined) return trunk ? trunk.nativeVlan : this.vlanOf(port.name);
    const vid = frame.vlanTag.vid;
    return trunk?.allowedVlans.includes(vid) ? vid : undefined;
  }

  private sendOnVlan(port: NetInterface, vlan: number, frame: EthernetFrame): void {
    const trunk = this.trunks.get(port.name);
    if (trunk ? !trunk.allowedVlans.includes(vlan) : this.vlanOf(port.name) !== vlan) return;
    if (trunk && trunk.nativeVlan !== vlan) {
      port.send(frame.vlanTag?.vid === vlan ? frame : { ...frame, vlanTag: { vid: vlan } });
    } else {
      const { srcMac, dstMac, payload } = frame;
      port.send(frame.vlanTag === undefined ? frame : { srcMac, dstMac, payload });
    }
  }
}

// Ethernet uplinks and virtual wireless client ports share this L2 bridge.
// Wireless ports are created by Network.associate, independently of RJ45 capacity.
export class ApDevice extends SwitchDevice {
  ssid = 'NetLab-WiFi';
  rangeMeters: number = WIFI_RANGE.default;

  constructor(network: Network, id: string, name: string, ports = 8) {
    super(network, id, name, 'ap', ports);
  }
}
