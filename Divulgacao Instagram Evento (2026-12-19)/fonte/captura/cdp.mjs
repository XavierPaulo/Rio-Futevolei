// Abre o Edge (ou Chrome) sem janela e controla pelo protocolo de depuração (sem instalar nada).
//   node cdp.mjs pagina <url> [segundos]                  → espera o título "PRONTO" e mostra o texto do #log
//   node cdp.mjs foto <url> <saida.png> <largura> <altura> [transparente] → screenshot da página
//   node cdp.mjs lote <arquivo.json>                       → [{ url, saida, w, h }] várias fotos de uma vez
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NAV = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const porta = 9300 + Math.floor(Math.random() * 500);
const perfil = mkdtempSync(join(tmpdir(), 'rf-cdp-'));
const nav = spawn(NAV, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--no-first-run',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', 'about:blank'], { stdio: 'ignore' });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 60 && !alvo; i++) { await dorme(250); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const esperando = new Map(), eventos = [];
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id); } else if (m.method) eventos.push(m); });
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; esperando.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const avalia = async expr => (await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await cmd('Page.enable'); await cmd('Runtime.enable');

async function abre(url, w, h, transparente) {
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  if (transparente) await cmd('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await cmd('Page.navigate', { url });
  for (let i = 0; i < 400; i++) { await dorme(100); if ((await avalia('document.readyState')) === 'complete') break; }
  await avalia('document.fonts ? document.fonts.ready.then(() => 1) : 1');
  await avalia(`Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; })))`);
}
async function foto(url, saida, w, h, transparente) {
  await abre(url, w, h, transparente);
  for (let i = 0; i < 600; i++) { const t = await avalia('document.title'); if (t !== 'ESPERE') break; await dorme(100); }
  await dorme(300);
  const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, captureBeyondViewport: false });
  writeFileSync(saida, Buffer.from(r.result.data, 'base64'));
  console.log('foto', saida);
}

const [modo, ...a] = process.argv.slice(2);
try {
  if (modo === 'pagina') {
    await abre(a[0], 1280, 900);
    const lim = (+a[1] || 120) * 10;
    for (let i = 0; i < lim; i++) { if ((await avalia('document.title')) === 'PRONTO') break; await dorme(100); }
    console.log(await avalia(`(document.getElementById('log')||document.body).textContent`));
    const erros = eventos.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && /error|warn/.test(e.params.type)));
    for (const e of erros.slice(0, 15)) console.log('!', JSON.stringify(e.params).slice(0, 400));
  } else if (modo === 'foto') {
    await foto(a[0], a[1], +a[2], +a[3], a[4] === 'transparente');
  } else if (modo === 'fotojs') {
    // abre, roda o script (pode ser async e devolver texto) e tira a foto
    await abre(a[0], +a[2], +a[3]);
    console.log('js:', await avalia(`(async () => { try { ${readFileSync(a[4], "utf8")} } catch (e) { return "ERRO " + e + " " + e.stack; } })()`));
    await dorme(500);
    const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: +a[2], height: +a[3], scale: 1 } });
    writeFileSync(a[1], Buffer.from(r.result.data, 'base64'));
    for (const e of eventos.filter(e => e.method === 'Runtime.exceptionThrown').slice(0, 8)) console.log('!', JSON.stringify(e.params).slice(0, 300));
  } else if (modo === 'lote') {
    for (const f of JSON.parse(readFileSync(a[0], 'utf8'))) await foto(f.url, f.saida, f.w, f.h, f.transparente);
  }
} finally { ws.close(); try { (await import('node:child_process')).execSync(`taskkill /pid ${nav.pid} /T /F`, { stdio: 'ignore' }); } catch { nav.kill(); } }
process.exit(0);
