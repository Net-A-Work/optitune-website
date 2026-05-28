// Capture a single OptiTune page screenshot. Usage: node capture-one.js <ws> <pageKey> <outFile>
const fs = require('fs'); const path = require('path');
const wsUrl = process.argv[2], pageKey = process.argv[3], outFile = process.argv[4];
const OUT = path.join(__dirname, 'assets', 'shots', outFile);
const ws = new WebSocket(wsUrl); let id = 0; const pending = {};
function send(method, params = {}, t = 15000) { return new Promise(res => { const i = ++id; const to = setTimeout(() => { if (pending[i]) { delete pending[i]; res({ __timeout: 1 }); } }, t); pending[i] = r => { clearTimeout(to); res(r); }; ws.send(JSON.stringify({ id: i, method, params })); }); }
const ev = (e) => send('Runtime.evaluate', { expression: e, returnByValue: true }).then(r => r && r.result && r.result.value);
const sleep = ms => new Promise(r => setTimeout(r, ms));
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending[m.id]) pending[m.id](m.result); });
ws.addEventListener('error', e => { console.error('WS ERR', e.message || e); process.exit(1); });
ws.addEventListener('open', async () => {
  await send('Page.enable'); await send('Runtime.enable');
  await ev(`(()=>{['loginModal','adminSetupModal','sessionMigrateModal'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none';});if(typeof State==='object'){State.user={id:'preview',username:'preview',email:'p@p',isAdmin:true,role:'admin',plan:'lifetime'};State.plan='lifetime';State.entitlementValidated=true;}return 1;})()`);
  await ev(`(()=>{try{if(typeof navigate==='function')navigate(${JSON.stringify(pageKey)});['loginModal','adminSetupModal'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none';});document.querySelectorAll('.modal-backdrop').forEach(m=>{if(m.id!=='toast-container')m.style.display='none';});window.scrollTo(0,0);return 'ok';}catch(e){return 'err:'+e.message;}})()`);
  await sleep(2500);
  const shot = await send('Page.captureScreenshot', { format: 'png' }, 20000);
  if (shot && shot.data) { fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64')); console.log('saved', outFile); }
  else console.log('FAILED', outFile, JSON.stringify(shot).slice(0,80));
  ws.close(); process.exit(0);
});
