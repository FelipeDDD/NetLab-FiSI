import { expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { PacketDetails, PacketInspector } from './PacketInspector';
import type { CapturedPacket } from '../packetCapture';
import { normalizePacketInspector } from '../packetInspectorLayout';
import * as i18n from '../i18n';

// Details are a pure view: do not initialize the live network or browser xterm.
const view = vi.hoisted(() => ({ packetInspectorOpen: false, packetCapture: {
  status: 'stopped', linkId: null, records: [] as CapturedPacket[], discarded: 0,
} }));
vi.mock('../store', () => ({ useStore: (select: (state: typeof view) => unknown) => select(view) }));
// These tests render static markup only; Chromium covers the layout/scroll effect.
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return { ...react, useLayoutEffect: react.useEffect };
});

it('renders nested details and truncation metadata while treating HTTP content as inert text', () => {
  const packet: CapturedPacket = { id: 1, start: 1500, end: 1580, kind: 'tcp', linkId: 'link',
    fromDeviceId: 'srv', toDeviceId: 'r', fromDeviceName: 'Server', toDeviceName: 'Router', fromInterface: 'eth0', toInterface: 'eth2',
    frame: { srcMac: 'aa', dstMac: 'bb', vlanTag: { vid: 10 }, payload: { kind: 'ipv4', src: 1, dst: 2, ttl: 64,
      l4: { kind: 'tcp', srcPort: 80, dstPort: 40000, syn: false, ack: true, rst: false, fin: false,
        app: { kind: 'http-response', status: 200, reason: 'OK', body: '<img src=x onerror="alert(1)">\n<script>bad()</script>' } } } },
    truncatedFields: [{ path: 'frame.payload.l4.app.body', originalLength: 20000, capturedLength: 16384 }],
  };
  const html = renderToStaticMarkup(createElement(PacketDetails, { packet, onClose: vi.fn() }));
  expect(html).toContain('Ethernet'); expect(html).toContain('IPv4'); expect(html).toContain('TCP'); expect(html).toContain('HTTP');
  expect(html).toContain('<dt>VLAN</dt><dd>802.1Q · VID 10</dd>');
  expect(html).toContain('Server / eth0 → Router / eth2'); expect(html).toContain('was truncated');
  expect(html).toContain('16384 of 20000'); expect(html).toContain('&lt;img'); expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<img'); expect(html).not.toContain('<script>');
  expect(html).not.toContain('checksum'); expect(html).not.toContain('Content-Length');
  expect(html).toContain('aria-label="Close packet details"');
  const technical = html.match(/<details\b[^>]*>[\s\S]*?<\/details>/)?.[0];
  expect(technical).toBeDefined();
  expect(technical).toContain('<summary>Technical details</summary>');
  expect(technical).toContain('<dt>Link ID</dt><dd>link</dd>');
  expect(technical).toContain('<dt>Device IDs</dt><dd>srv → r</dd>');
  expect(technical).not.toMatch(/<details\b[^>]*\bopen\b/);
});

it.each([
  ['de', 'Ohne Tag'],
  ['en', 'Untagged'],
  ['pt-BR', 'Sem tag'],
] as const)('shows a captured VLAN tag and handles older frames in %s', (language, untagged) => {
  const packet: CapturedPacket = { id: 1, start: 0, end: 80, kind: 'udp', linkId: 'old-link',
    fromDeviceId: 'a', toDeviceId: 'b', fromDeviceName: 'PC', toDeviceName: 'Switch',
    fromInterface: 'eth0', toInterface: 'eth1', truncatedFields: [],
    frame: { srcMac: 'aa', dstMac: 'bb', payload: { kind: 'ipv4', src: 1, dst: 2, ttl: 64,
      l4: { kind: 'udp', srcPort: 10000, dstPort: 53 } } },
  };
  const render = (record: CapturedPacket) => renderToStaticMarkup(createElement(PacketDetails, { packet: record, onClose: vi.fn() }));
  const translation = vi.spyOn(i18n, 'useTranslation')
    .mockReturnValue({ language, t: (key, values) => i18n.translate(language, key, values) });
  try {
    expect(render(packet)).toContain(`<dt>VLAN</dt><dd>${untagged}</dd>`);
    const marked = render({ ...packet, frame: { ...packet.frame, vlanTag: { vid: 20 } } });
    expect(marked).toContain('<dt>VLAN</dt><dd>802.1Q · VID 20</dd>');
    expect(marked).toContain('<dt>Destination MAC</dt><dd>bb</dd>');
    expect(marked).toContain('<h4>UDP</h4>');
  } finally {
    translation.mockRestore();
  }
});

it('shows historical link names in the list, reopening without details or changing capture data', () => {
  const packet: CapturedPacket = { id: 9, start: 0, end: 80, kind: 'arp', linkId: 'old-link',
    fromDeviceId: 'deleted-router', toDeviceId: 'deleted-switch', fromDeviceName: 'Old Router', toDeviceName: 'Old Switch',
    fromInterface: 'eth2', toInterface: 'eth7', truncatedFields: [],
    frame: { srcMac: 'aa', dstMac: 'ff', payload: { kind: 'arp', op: 'request', senderIp: 1, targetIp: 2, senderMac: 'aa', targetMac: null } },
  };
  view.packetCapture.records = [packet]; view.packetInspectorOpen = true;
  const html = renderToStaticMarkup(createElement(PacketInspector));
  expect(html).toContain('scope="col">Link</th>');
  expect(html).toContain('<span>Old Router</span><span>→ Old Switch</span>');
  expect(html).toContain('Old Router / eth2 → Old Switch / eth7 (old-link)');
  expect(html).not.toContain('aria-label="Packet details"');
  view.packetInspectorOpen = false;
  expect(renderToStaticMarkup(createElement(PacketInspector))).toBe('');
  view.packetInspectorOpen = true;
  expect(renderToStaticMarkup(createElement(PacketInspector))).not.toContain('aria-label="Packet details"');
  expect(view.packetCapture.records).toEqual([packet]);
});

it('opens on the latest 50-record page with Follow Live and clear pagination', () => {
  const template: CapturedPacket = { id: 1, start: 0, end: 80, kind: 'arp', linkId: 'link',
    fromDeviceId: 'pc', toDeviceId: 'sw', fromDeviceName: 'PC', toDeviceName: 'Switch',
    fromInterface: 'eth0', toInterface: 'eth1', truncatedFields: [],
    frame: { srcMac: 'aa', dstMac: 'ff', payload: { kind: 'arp', op: 'request', senderIp: 1, targetIp: 2, senderMac: 'aa', targetMac: null } },
  };
  view.packetCapture.records = Array.from({ length: 151 }, (_, i) => ({ ...template, id: i + 1 }));
  view.packetInspectorOpen = true;
  const html = renderToStaticMarkup(createElement(PacketInspector));
  expect(html).toContain('type="checkbox" checked=""');
  expect(html).toContain('Follow Live');
  expect(html).toContain('Page 4 of 4');
  expect(html).toContain('151–151 of 151');
  expect(html).toContain('Inspect packet 151,');
  expect(html).not.toContain('Inspect packet 150,');
  expect(html).not.toContain('Jump to latest');
});

it('offers both table modes on the same captured rows with all fields retained for Full/details', () => {
  view.packetInspectorOpen = true;
  const layout = normalizePacketInspector({ side: 'left', mode: 'compact' });
  const html = renderToStaticMarkup(createElement(PacketInspector, { layout, onLayoutChange: vi.fn() }));
  expect(html).toContain('packet-table is-compact'); expect(html).toContain('packet-full-column');
  for (const label of ['Time', 'Protocol', 'Summary', 'Source', 'Destination', 'Link']) expect(html).toContain(`>${label}</th>`);
  expect(html).toContain('aria-label="Swap packet panel position"'); expect(html).toContain('aria-label="Packet table view"');
  expect(html).toContain('value="compact" selected=""');
});
