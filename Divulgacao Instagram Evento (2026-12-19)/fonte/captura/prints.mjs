// Prints de partidas do Modo Evento (CPU x CPU, Urca 2, duplas sorteadas), sem mexer nos arquivos do jogo.
//   node prints.mjs <pasta-saida> [partidas=7] [candidatos-por-partida=6]
// Usa os ganchos de depuração do jogo (window.__rf): começa a Exibição pelo próprio menu (hud.actions.start),
// avança os quadros à mão (setExportMode + frameStep) e tira a foto quando um atleta está na execução de um golpe
// (nunca na preparação) com a bola no ar. Esconde só na captura (CSS injetado) a legenda de golpes, os avisos
// com nome de golpe (callout) e as faixas de texto (ticker).
import { spawn, execSync } from 'node:child_process';
import { writeFileSync, existsSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [saida, nPart = '7', nCand = '6'] = process.argv.slice(2);
mkdirSync(saida, { recursive: true });
const W = 1920, H = 1080;
const URL = 'http://127.0.0.1:8790/Rio%20Futev%C3%B4lei%205.0/index.html?evento';
const NAV = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const porta = 9300 + Math.floor(Math.random() * 500);
const perfil = mkdtempSync(join(tmpdir(), 'rf-cdp-'));
const nav = spawn(NAV, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--no-first-run',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 60 && !alvo; i++) { await dorme(250); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const esperando = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') console.log('!', JSON.stringify(m.params).slice(0, 300)); });
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; esperando.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async expr => { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) console.log('ERRO', JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result?.result?.value; };
await cmd('Page.enable'); await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await cmd('Page.navigate', { url: URL });
for (let i = 0; i < 600; i++) { await dorme(100); if (await js('!!window.__rf && document.readyState === "complete"')) break; }
await dorme(4000);
await js(`(() => { const s = document.createElement('style'); s.textContent = '.callout,.ticker,.legend,.join{display:none!important}'; document.head.appendChild(s); return 1; })()`);

// SEM_HITBOX=1: esconde só na captura os cilindros da hitbox (o jogo não muda)
const semHitbox = process.env.SEM_HITBOX === '1';
const passo = n => js(`(async () => { const rf = window.__rf; ${semHitbox ? "for (const v of (rf.view && rf.view.views) || []) for (const o of [v.hitbox, ...(v.zones || [])]) if (o && !o.__sem) { Object.defineProperty(o, 'visible', { get: () => false, set: () => {}, configurable: true }); o.__sem = 1; }" : ''} for (let i = 0; i < ${n}; i++) rf.frameStep(1/60); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const m = rf.match;
  const b = m.ball; const sw = m.players.filter(p => p.swing && p.swing.kind !== 'serve' && p.swing.kind !== 'dive' && !p.hold && p.swing.t >= 0.12 && p.swing.t <= 0.42);
  return { mode: rf.mode, state: m.state, ov: document.querySelector('.overlay')?.className || '', by: b && b.alive !== false ? +(b.y ?? b.pos?.y ?? 0).toFixed(2) : -1,
    sw: sw.map(p => p.char.id + ':' + p.swing.kind + ':' + (p.swing.anim || '') + ':' + p.swing.t.toFixed(2)), placar: m.teams.map(t => t.score).join('x'), clima: (m.weather || []).join('+') }; })()`);

const ids = ['giulia', 'tom', 'zefa', 'nando'];
const log = [];
for (let p = 1; p <= +nPart; p++) {
  const s = [...ids]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  const teams = [[s[0], s[1]], [s[2], s[3]]];
  await js(`(() => { const rf = window.__rf; rf.setExportMode(true); rf.hud.actions.start('solo', ${JSON.stringify(teams)}, {}, 'exh', null, { 0: [], 1: [] }); return rf.mode; })()`);
  let n = 0, ult = -999, k = 0, info;
  for (k = 0; k < 4000 && n < +nCand; k++) {
    info = await passo(2);
    if (info.mode === 'paused' || /show/.test(info.ov)) { await js(`(() => { const o = document.querySelector('.overlay'); const b = o && o.querySelector('button, .btn, [data-id]'); if (b) b.click(); return 1; })()`); continue; }
    if (info.mode !== 'play' || info.state !== 'rally' || !info.sw.length || info.by < 0.6 || k - ult < 40) continue;
    ult = k; n++;
    const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    const nome = `p${String(p).padStart(2, '0')}-c${n}.png`;
    writeFileSync(join(saida, nome), Buffer.from(r.result.data, 'base64'));
    const l = `${nome} ${teams[0].join('+')} x ${teams[1].join('+')} | ${info.sw.join(' ')} | bola ${info.by} | placar ${info.placar} | clima ${info.clima || 'normal'}`;
    console.log(l); log.push(l);
  }
  if (!n) console.log(`partida ${p}: sem candidato (último estado ${JSON.stringify(info)})`);
}
writeFileSync(join(saida, 'candidatos.txt'), log.join('\n'));
ws.close(); try { execSync(`taskkill /pid ${nav.pid} /T /F`, { stdio: 'ignore' }); } catch { nav.kill(); }
process.exit(0);
