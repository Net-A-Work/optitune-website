// Capture clean OptiTune PC page screenshots over CDP (timeout-guarded).
const fs = require('fs');
const path = require('path');
const wsUrl = process.argv[2];
const OUT = path.join(__dirname, 'assets', 'shots');

const TARGETS = [
  ['dashboard', 'dashboard'],
  ['tempalerts', 'tempalerts'],
  ['game', 'game'],
  ['processes', 'processes'],
  ['benchmarks', 'benchmarks'],
  ['backup', 'backup'],
  ['gpu', 'gpu'],
  ['cpu', 'cpu'],
  ['network', 'network'],
  ['drivers', 'drivers'],
  ['scheduler', 'scheduler'],
  ['audio', 'audio'],
];

const ws = new WebSocket(wsUrl);
let id = 0;
const pending = {};
function send(method, params = {}, timeoutMs = 15000) {
  return new Promise((resolve) => {
    const i = ++id;
    const t = setTimeout(() => { if (pending[i]) { delete pending[i]; resolve({ __timeout: true }); } }, timeoutMs);
    pending[i] = (r) => { clearTimeout(t); resolve(r); };
    ws.send(JSON.stringify({ id: i, method, params }));
  });
}
function evaluate(expression, awaitPromise = false) {
  return send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
    .then(r => (r && r.result && r.result.value) || (r && r.__timeout ? 'TIMEOUT' : 'no-value'));
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending[m.id]) pending[m.id](m.result);
});
ws.addEventListener('error', e => { console.error('WS ERR', e.message || e); process.exit(1); });

ws.addEventListener('open', async () => {
  console.log('enable Page:', JSON.stringify(await send('Page.enable')));
  await send('Runtime.enable');

  console.log('setup:', await evaluate(`(() => {
    try {
      ['loginModal','adminSetupModal','sessionMigrateModal'].forEach(idn => { const e=document.getElementById(idn); if(e) e.style.display='none'; });
      if (typeof State === 'object') {
        State.user = { id:'preview', username:'preview', email:'preview@optitunepc.co.uk', isAdmin:true, role:'admin', plan:'lifetime' };
        State.plan = 'lifetime';
        State.entitlementValidated = true;
      }
      return 'ok';
    } catch (e) { return 'setup-err:' + e.message; }
  })()`));

  for (const [pageKey, file] of TARGETS) {
    const nav = await evaluate(`(() => {
      try {
        if (typeof navigate === 'function') navigate(${JSON.stringify(pageKey)});
        else { document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); const pg=document.getElementById('page-'+${JSON.stringify(pageKey)}); if(pg) pg.classList.add('active'); }
        ['loginModal','adminSetupModal'].forEach(idn => { const e=document.getElementById(idn); if(e) e.style.display='none'; });
        document.querySelectorAll('.modal-backdrop').forEach(m => { if (m.id!=='toast-container') m.style.display='none'; });
        window.scrollTo(0,0);
        return 'nav-ok';
      } catch (e) { return 'nav-err:' + e.message; }
    })()`);
    await sleep(2500);
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 20000);
    if (shot && shot.data) {
      fs.writeFileSync(path.join(OUT, file + '.png'), Buffer.from(shot.data, 'base64'));
      console.log('saved ' + file + '.png  (' + pageKey + ', ' + nav + ')');
    } else {
      console.log('FAILED ' + file + '  (' + pageKey + ', ' + nav + ', shot=' + JSON.stringify(shot).slice(0,80) + ')');
    }
  }
  console.log('done');
  ws.close();
  process.exit(0);
});
