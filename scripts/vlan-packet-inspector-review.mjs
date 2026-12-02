import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function reviewPacketVlans({ page, run, wait, ping, left, right, hosts, report, root }) {
  const mark = name => { report.results['Packet VLAN: ' + name] = { passed: true }; };
  const ethernetDetails = '.packet-details .packet-detail-layer:first-of-type';
  const vlanText = () => run(`return [...document.querySelectorAll('.packet-details .packet-detail-layer:first-of-type dt')]
    .find(el => el.textContent === 'VLAN')?.nextElementSibling?.textContent;`);
  const captureButton = label => run(`[...document.querySelectorAll('.packet-capture-controls button')]
    .find(button => button.textContent === ${JSON.stringify(label)}).click();`);
  const select = async (record, label) => {
    await run(`const row = document.querySelector('.packet-time[aria-label^="Inspect packet ${record.id},"]');
      row.scrollIntoView({block:'nearest'}); row.click();`);
    await wait(`document.querySelector('.packet-details h3')?.textContent.startsWith('Packet #${record.id} ')`);
    assert.equal(await vlanText(), label);
  };
  const records = () => run('return store.getState().packetCapture.records');
  const clearArp = () => run(`for (const id of ${JSON.stringify(hosts)}) store.getState().clearArpCache(id);`);
  const setTrunk = async (id, allowed) => {
    assert.equal(await run(`const sw = sim.net.devices.get('${id}');
      return store.getState().configureSwitchVlan(sw.id,'eth2',sw.portVlan('eth2'),{allowedVlans:${JSON.stringify(allowed)}});`), true);
  };
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await run(`lang.getState().setLanguage('pt-BR');
    (await import('/src/uiTheme.ts')).useUiTheme.getState().setTheme('graphite-dark');
    store.getState().select(null); store.getState().setPacketInspectorOpen(true);`);
  await wait("document.querySelector('#packet-inspector')");
  await setTrunk(left, [10, 20]);
  await setTrunk(right, [10, 20]);
  await clearArp();
  await captureButton('Start capture');
  assert.equal(await ping(0, 2), true);
  assert.equal(await ping(1, 3), true);
  await captureButton('Pause capture');
  const captured = await records();
  let tagged10;
  for (const [source, destination, vid] of [[hosts[0], hosts[2], 10], [hosts[1], hosts[3], 20]]) {
    for (const [protocol, isRequest] of [
      ['arp', p => p.kind === 'arp' && p.op === 'request'],
      ['icmp', p => p.kind === 'ipv4' && p.l4.msg?.type === 'echo-request'],
    ]) {
      const start = captured.find(r => r.fromDeviceId === source && r.kind === protocol && isRequest(r.frame.payload));
      const trunk = captured.find(r => r.parentTransferId === start.id);
      const end = captured.find(r => r.parentTransferId === trunk.id);
      assert.deepEqual([start, trunk, end].map(r => [r.fromDeviceId, r.toDeviceId, r.frame.vlanTag?.vid]), [
        [source, left, undefined], [left, right, vid], [right, destination, undefined],
      ]);
      for (const [record, label] of [[start, 'Sem tag'], [trunk, '802.1Q · VID ' + vid], [end, 'Sem tag']]) {
        await select(record, label);
      }
      if (vid === 10 && protocol === 'arp') tagged10 = trunk;
    }
  }
  mark('ARP and ICMP show the three correlated Ethernet hops for VLANs 10 and 20');
  for (const [language, label] of [['de', 'Ohne Tag'], ['en', 'Untagged'], ['pt-BR', 'Sem tag']]) {
    await run(`lang.getState().setLanguage('${language}')`);
    await wait(`document.querySelector('.packet-details').textContent.includes('${label}')`);
    assert.equal(await vlanText(), label);
  }
  await setTrunk(left, [10]);
  await setTrunk(right, [10]);
  assert.deepEqual(await records(), captured);
  await select(tagged10, '802.1Q · VID 10');
  assert.equal(await run('return (await app.controller.flush()).ok;'), true);
  await run(`document.querySelector('.packet-table tbody tr[data-selected="true"]').scrollIntoView({block:'center'});
    document.querySelector('${ethernetDetails}').scrollIntoView({block:'nearest'}); await document.fonts.ready;`);
  const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const directory = path.join(root, '.playwright-mcp/reviews/vlan-packet-inspector');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'vid-10.png'), Buffer.from(screenshot.data, 'base64'));
  mark('paused details survive configuration changes and translate without losing selection');
  await run(`document.querySelector('.packet-view-filters').open = true;
    const filter = document.querySelector('.packet-link-filter select');
    filter.value = ${JSON.stringify(tagged10.linkId)}; filter.dispatchEvent(new Event('change', {bubbles:true}));`);
  await wait(`document.querySelectorAll('.packet-table tbody tr').length === ${captured.filter(r => r.linkId === tagged10.linkId).length}`);
  assert.equal(await vlanText(), '802.1Q · VID 10');
  await run(`[...document.querySelectorAll('.packet-protocol-options label')].find(label => label.textContent.trim() === 'ICMP')
    .querySelector('input').click();`);
  await wait(`document.querySelectorAll('.packet-table tbody tr').length === ${captured.filter(r => r.linkId === tagged10.linkId && r.kind === 'icmp').length}`);
  const taggedIcmp = captured.find(r => r.linkId === tagged10.linkId && r.kind === 'icmp' && r.frame.vlanTag?.vid === 20);
  await select(taggedIcmp, '802.1Q · VID 20');
  mark('link and protocol filtering preserve selected transmission details');
  await run(`document.querySelector('.packet-view-filters > .mini-btn').click();`);
  await setTrunk(left, [10, 20]);
  await clearArp();
  await captureButton('Stop capture');
  await captureButton('Start capture');
  assert.equal(await ping(1, 3), false);
  await captureButton('Pause capture');
  const blocked = await records();
  const trunk = blocked.find(r => r.fromDeviceId === left && r.toDeviceId === right);
  assert.equal(trunk.frame.vlanTag?.vid, 20);
  assert.equal(blocked.some(r => r.fromDeviceId === right), false);
  await select(trunk, '802.1Q · VID 20');
  mark('a VID blocked by the receiving Switch is still visible on the incoming Trunk');
}
