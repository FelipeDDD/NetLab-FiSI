import assert from 'node:assert/strict';

// Use the disposable Chromium and IndexedDB harness from test-project-repository.mjs.
// Device placement/cabling use canvas actions. All IPv4 and VLAN edits use Inspector forms.
export async function reviewSwitchVlans(page, url, report, packetReviewRoot) {
  const db = 'netlab-idb-test-' + crypto.randomUUID();
  const run = code => page.evaluate(code);
  const wait = async expression => {
    for (let i = 0; i < 160; i++) {
      if (await run('return !!(' + expression + ')').catch(() => false)) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw Error('Inspector timeout: ' + expression);
  };
  const boot = async () => {
    await wait("document.readyState === 'complete' && location.pathname === '/__application_boot_test__'");
    await run(`await import('/src/styles.css'); await import('/src/themes.css'); await import('/src/buttons.css');
      await import('/node_modules/@xyflow/react/dist/style.css');
      window.store = (await import('/src/store.ts')).useStore;
      window.sim = (await import('/src/sim.ts')).sim;
      window.lang = (await import('/src/i18n/index.ts')).useLanguage;
      const {mountWorkspaceApplication} = await import('/src/workspace/WorkspaceApplication.tsx');
      window.app = mountWorkspaceApplication(document.querySelector('#root'), {repositoryOptions: {databaseName: ${JSON.stringify(db)}},
        legacy: {storage:{getItem:()=>null}, origin: location.origin}});
      await app.ready;`);
    await wait("document.querySelector('.workspace-tabs')");
  };
  const open = async (id, tab) => {
    await run(`store.getState().select(${JSON.stringify(id)});`);
    await wait(`document.querySelector('.inspector:not([hidden]) [id$="-tab-${tab}"]')`);
    await run(`document.querySelector('.inspector:not([hidden]) [id$="-tab-${tab}"]').click()`);
    await wait(`document.querySelector('.inspector:not([hidden]) [id$="-panel-${tab}"]:not([hidden])')`);
  };
  const row = port => '.switch-vlan-editor[aria-label="' + port + '"]';
  const input = async (selector, text) => {
    await run(`const el=document.querySelector(${JSON.stringify(selector)}); el.focus(); el.select();`);
    if (text) await page.send('Input.insertText', {text});
    else {
      await page.send('Input.dispatchKeyEvent', {type:'keyDown', key:'Backspace', windowsVirtualKeyCode:8});
      await page.send('Input.dispatchKeyEvent', {type:'keyUp', key:'Backspace', windowsVirtualKeyCode:8});
    }
  };
  const apply = port => run(`document.querySelector('${row(port)}').requestSubmit()`);
  const mark = name => { report.results['VLAN Inspector: ' + name] = {passed:true}; };
  try {
    await page.send('Page.navigate', {url});
    await boot();
    const ids = await run(`const s=store.getState();
      const ids=['switch','switch','host','host','host','host'].map((kind,i)=>{
        s.addDeviceAt(kind,{x:80+i%3*220,y:80+Math.floor(i/3)*180});return store.getState().nodes.at(-1).id;
      });
      for (const [a,b] of [[2,0],[3,0],[4,1],[5,1],[0,1]]) s.onConnect({source:ids[a],target:ids[b]});
      return ids;`);
    const [left, right, ...hosts] = ids;
    for (const [i,id] of hosts.entries()) {
      await open(id, 'network');
      const ipField = '.inspector:not([hidden]) .ipv4-form input[name=ip]';
      await wait(`document.querySelector('${ipField}')?.offsetWidth`);
      await input(ipField, '192.0.2.' + (10+i) + '/24');
      await run('document.activeElement.blur()');
      await wait(`sim.net.devices.get('${id}').interfaces[0].ip?.prefix === 24`);
    }
    const policy = (id,port) => run(`return sim.net.devices.get('${id}').portVlan('${port}')`);
    for (const id of [left,right]) {
      await open(id,'vlan');
      assert.equal(await policy(id,'eth2'),1);
      for (const [port,vid] of [['eth0','10'],['eth1','20']]) {
        await input(row(port)+' input[name=vid]',vid);
        await run('document.activeElement.blur()');
        assert.equal(await policy(id,port),Number(vid));
      }
      await run(`const el=document.querySelector('${row('eth2')} select');el.value='trunk';el.dispatchEvent(new Event('change',{bubbles:true}));`);
      await input(row('eth2')+' input[name=allowed]','10,20');
      assert.equal(await policy(id,'eth2'),1);
      await apply('eth2');
      assert.deepEqual(await policy(id,'eth2'),{allowedVlans:[10,20]});
    }
    mark('two Access VLANs and one Trunk per switch, configured in the forms');
    const ping = (a,b) => run(`const from=sim.net.devices.get('${hosts[a]}'), to=sim.net.devices.get('${hosts[b]}');
      const id=from.allocIcmpId(), target=to.interfaces[0].ip.addr; let reply=false;
      from.onIcmp(id,e=>{if(e.type==='reply' && e.from===target)reply=true;});
      const err=from.sendEcho(target,id,1); sim.net.scheduler.advanceTo(sim.net.now+6000); from.offIcmp(id); if(err)throw Error(err); return reply;`);
    assert(await ping(0,2)); assert(await ping(2,0)); assert(await ping(1,3)); assert(await ping(3,1));
    assert.equal(await ping(0,3),false); assert.equal(await ping(1,2),false);
    mark('real echoes in both VLANs and isolation across VLANs');
    const allowed = row('eth2')+' input[name=allowed]', native = row('eth2')+' input[name=native]';
    const historySize = () => run('return store.getState().topologyHistory.past.length');
    const before = await historySize();
    for (const value of ['','0,10','10,4095','10.5','10,,20','10,10']) {
      await input(allowed,value); await apply('eth2');
      await wait(`document.querySelector('${row('eth2')} [role=alert]')`);
      assert.equal(await historySize(),before);
    }
    const messages = new Set();
    for (const language of ['de','en','pt-BR']) {
      await run(`lang.getState().setLanguage('${language}')`);
      messages.add(await run(`return document.querySelector('${row('eth2')} [role=alert]').textContent`));
      assert.equal(await run(`return document.querySelector('${allowed}').value`),'10,10');
    }
    assert.equal(messages.size,3);
    mark('invalid and duplicate lists; dynamic error and draft in three languages');
    await input(allowed,'10'); await input(native,'20'); await apply('eth2');
    assert.deepEqual(await policy(right,'eth2'),{allowedVlans:[10,20]});
    assert.equal(await historySize(),before);
    await input(native,''); await apply('eth2');
    assert.equal(await historySize(),before+1);
    assert(await ping(0,2)); assert.equal(await ping(1,3),false);
    await run('store.getState().undoTopology()');
    assert(await ping(1,3));
    await run('store.getState().redoTopology()');
    assert.equal(await ping(1,3),false);
    await run('store.getState().undoTopology()');
    mark('asymmetric pruning affects only VLAN 20; Undo and Redo restore actual traffic');
    await input(native,'10'); await apply('eth2');
    assert.equal(await ping(0,2),false);
    await open(left,'vlan'); await input(native,'10'); await apply('eth2');
    assert(await ping(0,2)); assert(await ping(1,3));
    mark('native VLAN mismatch and matching native VLANs');
    const modeSelect = row('eth2')+' select';
    await run(`const el=document.querySelector('${modeSelect}');el.value='access';el.dispatchEvent(new Event('change',{bubbles:true}));`);
    await input(row('eth2')+' input[name=vid]', '4095'); await apply('eth2');
    assert.deepEqual(await policy(left,'eth2'),{allowedVlans:[10,20],nativeVlan:10});
    await input(row('eth2')+' input[name=vid]', '30'); await apply('eth2');
    assert.equal(await policy(left,'eth2'),30);
    await run('store.getState().undoTopology()');
    assert.deepEqual(await policy(left,'eth2'),{allowedVlans:[10,20],nativeVlan:10});
    mark('Trunk to Access and Undo restore the full allowlist and native VLAN');
    const original = await run('return store.getState().captureWorkspaceDocument().topology');
    assert.equal(await run('return (await app.controller.flush()).ok'),true);
    const realm = await run('return performance.timeOrigin');
    await page.send('Page.reload',{ignoreCache:true});
    await wait(`performance.timeOrigin !== ${realm} && document.readyState === 'complete'`);
    await boot();
    assert.deepEqual(await run('return store.getState().captureWorkspaceDocument().topology'),original);
    if (packetReviewRoot) {
      const { reviewPacketVlans } = await import('./vlan-packet-inspector-review.mjs');
      await reviewPacketVlans({ page, run, wait, ping, left, right, hosts, report, root: packetReviewRoot });
    }
    assert.equal(await run(`return store.getState().importJson(${JSON.stringify(JSON.stringify(original))}, () => true)`),null);
    assert.deepEqual(await run('return store.getState().captureWorkspaceDocument().topology'), original);
    assert(await ping(0,2)); assert(await ping(1,3));
    mark('Save/Load and real page reload preserve both trunks, addresses and links');
  } finally {
    await run('window.app?.dispose()');
    await page.send('Page.navigate', {url});
    await wait("!window.app && document.readyState === 'complete'");
    await run(`await new Promise((resolve,reject)=>{
      const r=indexedDB.deleteDatabase(${JSON.stringify(db)}); r.onsuccess=resolve; r.onerror=()=>reject(r.error);
      r.onblocked=()=>reject(Error('Disposable database blocked'));
    })`);
  }
}
