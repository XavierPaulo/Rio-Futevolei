// Executável Windows do MODO EVENTO (offline, tela cheia, sem nada de navegador).
// O jogo (conteúdo do pacote itch.io do Evento) fica em jogo\ e é servido pelo endereço interno app://evento/,
// para que módulos, fetch das músicas e o localStorage funcionem igual ao navegador, sem internet.
// Teclas: F5 (ou Ctrl+R) recarrega o jogo. Alt+F4 fecha. Nenhum outro atalho de navegador existe.
const { app, BrowserWindow, Menu, protocol, net } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// música e sons tocam sem precisar de clique antes
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// só uma janela do jogo por vez
if (!app.requestSingleInstanceLock()) { app.quit(); }

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }
]);

const JOGO = path.join(__dirname, 'jogo');
const fs = require('fs');
let win = null;

// 5.2: modo leve (computador fraco): F8 liga e desliga, guardado neste PC (leve.json na pasta de dados do app).
// Da primeira vez vale src/data/colagem.js → desempenho.executavel.padraoLigado (editor de visual → Desempenho).
// ?exe = música em fluxo (src/music.js) · ?leve = resolução e efeito mais leves (src/main.js)
function padraoLeve() {
  try {
    const t = fs.readFileSync(path.join(JOGO, 'src', 'data', 'colagem.js'), 'utf8');
    const d = JSON.parse(t.slice(t.indexOf('{', t.indexOf('export default'))).trim().replace(/;\s*$/, ''));
    return ((d.desempenho || {}).executavel || {}).padraoLigado !== false;
  } catch (_) { return true; }
}
const arqLeve = () => path.join(app.getPath('userData'), 'leve.json');
function lerLeve() { try { return !!JSON.parse(fs.readFileSync(arqLeve(), 'utf8')).leve; } catch (_) { return padraoLeve(); } }
function gravarLeve(v) { try { fs.writeFileSync(arqLeve(), JSON.stringify({ leve: v })); } catch (_) { } }
let leve = true;
const inicio = () => 'app://evento/index.html?evento&exe' + (leve ? '&leve' : '');

// 5.2: diagnóstico — "diagnostico.txt" ao lado do .exe (ou na pasta de dados, se ali não der para gravar): placa de
// vídeo, se o desenho está na placa ou no processador, quadros por segundo e memória, de minuto em minuto
// (F9 mostra na tela onde o arquivo está e a última medida)
let arqDiag = null, ultimaMedida = 'ainda medindo (a primeira medida sai 20 s depois de abrir)';
function diag(txt) {
  const linha = `[${new Date().toLocaleString('pt-BR')}] ${txt}\r\n`;
  if (/quadros\/s/.test(txt)) ultimaMedida = txt;
  for (const p of arqDiag ? [arqDiag] : [path.join(path.dirname(process.execPath), 'diagnostico.txt'), path.join(app.getPath('userData'), 'diagnostico.txt')]) {
    try { fs.appendFileSync(p, linha); arqDiag = p; return; } catch (_) { }
  }
}
async function diagInicio() {
  const { screen } = require('electron');
  const d = screen.getPrimaryDisplay();
  diag(`Chapa Rio Futevôlei Evento ${app.getVersion()} · Electron ${process.versions.electron} · Windows ${require('os').release()} · ${Math.round(require('os').totalmem() / 1048576)} MB de RAM · ${require('os').cpus()[0].model}`);
  diag(`Tela ${d.size.width}x${d.size.height}, zoom do Windows ${Math.round(d.scaleFactor * 100)}% · modo leve ${leve ? 'LIGADO' : 'desligado'} (F8)`);
  try { const g = await app.getGPUInfo('basic'); diag('Placa: ' + (g.gpuDevice || []).map(x => `${x.vendorId}:${x.deviceId}${x.active ? ' (ativa)' : ''} driver ${x.driverVersion || '?'}`).join(' · ')); } catch (_) { }
}
const MEDIR = `new Promise(ok => {
  let gl = '?';
  try { const c = document.createElement('canvas').getContext('webgl'); const e = c.getExtension('WEBGL_debug_renderer_info'); gl = e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER); } catch (_) { }
  let n = 0, pior = 0, ant = performance.now(); const t0 = ant;
  const f = () => { const a = performance.now(); pior = Math.max(pior, a - ant); ant = a; n++;
    if (a - t0 < 5000) requestAnimationFrame(f); else ok({ fps: n * 1000 / (a - t0), pior, gl, w: innerWidth, h: innerHeight, dpr: devicePixelRatio,
      musica: (() => { try { const m = window.__rf && __rf.music; return m ? m.state + ' ' + (m.kind || '') + (m.src ? (m.src.buffer ? ' (arquivo inteiro)' : ' (em fluxo)') : '') : '?'; } catch (_) { return '?'; } })(),
      cpu: window.__rf && __rf.cpuMs != null ? Math.round(__rf.cpuMs * 10) / 10 : null,
      heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }); };
  requestAnimationFrame(f);
})`;
let glMostrado = false;
async function diagMedida() {
  if (!win || win.isDestroyed()) return;
  try {
    const r = await win.webContents.executeJavaScript(MEDIR, true);
    placaTxt = r.gl + (/swiftshader|software|basic render/i.test(r.gl) ? '  <-- SEM PLACA DE VÍDEO' : '');
    if (!glMostrado) { glMostrado = true; try { diag('Recursos da placa: ' + JSON.stringify(app.getGPUFeatureStatus())); } catch (_) { } diag(`Desenho (WebGL): ${r.gl}${/swiftshader|software|basic render/i.test(r.gl) ? '  <-- SEM PLACA DE VÍDEO (desenho no processador)' : ''}`); }
    const met = app.getAppMetrics(), porTipo = {};
    for (const m of met) porTipo[m.type] = (porTipo[m.type] || 0) + (m.memory ? m.memory.workingSetSize : 0);
    const mem = Object.values(porTipo).reduce((a, b) => a + b, 0);
    const partes = Object.entries(porTipo).map(([k, v]) => k + ' ' + Math.round(v / 1024)).join(', ');
    diag(`${r.fps.toFixed(1)} quadros/s (pior quadro ${Math.round(r.pior)} ms, processador ${r.cpu ?? '?'} ms por quadro) · janela ${r.w}x${r.h} x${r.dpr} · memória do jogo ${Math.round(mem / 1024)} MB [${partes}] (JS ${r.heap ?? '?'} MB) · música ${r.musica} · modo leve ${leve ? 'ligado' : 'desligado'}`);
  } catch (e) { diag('medida falhou: ' + e.message); }
}

// 5.2: aviso rápido na tela (modo leve ligado/desligado)
function aviso(txt, ms = 2600) {
  if (!win || win.isDestroyed()) return;
  const js = `(() => { const d = document.createElement('div'); d.textContent = ${JSON.stringify(txt)};
    d.style.cssText = 'position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:99999;background:#1d1a2b;color:#fff6ea;font:bold 20px sans-serif;padding:12px 22px;border-radius:12px;pointer-events:none;transition:opacity .6s;white-space:pre-line;max-width:90vw;text-align:center';
    document.body.append(d); setTimeout(() => d.style.opacity = '0', ${ms}); setTimeout(() => d.remove(), ${ms + 700}); })()`;
  win.webContents.executeJavaScript(js, true).catch(() => { });
}
let avisoPendente = null;
// data em que o executável foi gerado (build.json, escrito pelo build-exe-evento.ps1)
const BUILD = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'build.json'), 'utf8')).gerado; } catch (_) { return '?'; } })();

// 5.2: painel do diagnóstico na tela (F9): quadros por segundo ao vivo, placa de vídeo, memória e onde o arquivo está
let painel = !!process.env.RF_PAINEL; // RF_PAINEL / RF_FOTO: só para teste (abre com o painel / grava uma foto da tela)
function textoPainel() {
  return `Executável de ${BUILD} · modo leve ${leve ? 'ligado' : 'desligado'}\nArquivo: ${arqDiag || 'não consegui gravar (nem ao lado do .exe nem em %APPDATA%)'}\nÚltima medida: ${ultimaMedida}\nPlaca: ${placaTxt}`;
}
let placaTxt = '?';
function mostraPainel() {
  if (!win || win.isDestroyed()) return;
  const js = `(() => {
    let d = document.getElementById('rf-diag');
    if (!d) {
      d = document.createElement('div'); d.id = 'rf-diag';
      d.style.cssText = 'position:fixed;left:12px;top:12px;z-index:99999;background:rgba(29,26,43,.92);color:#fff6ea;font:16px/1.4 monospace;padding:12px 16px;border-radius:10px;pointer-events:none;white-space:pre-wrap;max-width:70vw';
      const fps = document.createElement('b'); fps.style.cssText = 'display:block;font-size:22px;color:#ffd21a'; d.append(fps);
      const t = document.createElement('div'); d.append(t); document.body.append(d);
      let n = 0, t0 = performance.now(), pior = 0, ant = t0;
      const f = () => { if (!d.isConnected) return; const a = performance.now(); pior = Math.max(pior, a - ant); ant = a; n++;
        if (a - t0 >= 1000) { fps.textContent = (n * 1000 / (a - t0)).toFixed(0) + ' quadros/s · pior quadro ' + Math.round(pior) + ' ms'; n = 0; t0 = a; pior = 0; }
        requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
    d.lastChild.textContent = ${JSON.stringify(textoPainel())};
  })()`;
  win.webContents.executeJavaScript(js, true).catch(() => { });
}
function escondePainel() {
  if (win && !win.isDestroyed()) win.webContents.executeJavaScript(`(() => { const d = document.getElementById('rf-diag'); if (d) d.remove(); })()`, true).catch(() => { });
}
setInterval(() => { if (painel) mostraPainel(); }, 3000);

// 5.2: teste de desempenho (Ctrl+Shift+T): o jogo passa por várias configurações e mede cada uma
let testando = false;
async function testeDesempenho() {
  if (testando || !win || win.isDestroyed()) return;
  testando = true;
  diag(`Teste de desempenho começou (modo leve ${leve ? 'ligado' : 'desligado'})`);
  const js = `(async () => {
    if (!window.__rf || !__rf.testeDesempenho) return null;
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1d1a2b;color:#fff6ea;font:bold 20px sans-serif;padding:12px 22px;border-radius:12px;pointer-events:none';
    document.body.append(box);
    try { return await __rf.testeDesempenho(t => { box.textContent = t + ' (não mexa no jogo)'; }); } finally { box.remove(); }
  })()`;
  try {
    const r = await win.webContents.executeJavaScript(js, true);
    if (!r) { aviso('Teste de desempenho: o jogo ainda não estava pronto. Tente de novo numa partida.', 6000); return; }
    const linhas = r.map(x => `${x.nome}: ${x.fps} quadros/s · processador ${x.cpu} ms por quadro · pior quadro ${x.pior} ms`);
    for (const l of linhas) diag('Teste · ' + l);
    aviso('TESTE DE DESEMPENHO (tire uma foto desta tela)\n' + linhas.join('\n'), 30000);
  } catch (err) { diag('teste falhou: ' + err.message); aviso('Teste de desempenho falhou: ' + err.message, 8000); }
  finally { testando = false; }
}

function criarJanela() {
  win = new BrowserWindow({
    kiosk: true,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#f4dfae',
    title: 'Chapa Rio Futevôlei',
    icon: path.join(__dirname, 'icone.ico'),
    webPreferences: {
      devTools: false,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false
    }
  });
  win.setMenu(null);
  const wc = win.webContents;

  // nada de zoom (Ctrl + roda do mouse, pinça)
  wc.on('zoom-changed', () => wc.setZoomFactor(1));
  wc.on('did-finish-load', () => {
    wc.setZoomFactor(1); wc.setVisualZoomLevelLimits(1, 1).catch(() => {});
    if (avisoPendente) { const t = avisoPendente; avisoPendente = null; setTimeout(() => aviso(t), 800); }
    // 5.2: sem aviso na abertura (pedido do Paulo: nada aparece por cima do jogo no Evento)
    if (painel) setTimeout(mostraPainel, 300);
  });

  // nenhuma janela nova, nenhum link para fora do jogo
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', (e, url) => { if (!url.startsWith('app://evento/')) e.preventDefault(); });
  wc.on('will-redirect', (e, url) => { if (!url.startsWith('app://evento/')) e.preventDefault(); });

  // teclado: só F5 / Ctrl+R recarregam; F11, F12, Ctrl+W/T/N/L/P/S/+/-/0 e afins não fazem nada
  // (as outras teclas seguem para o jogo normalmente)
  wc.on('before-input-event', (e, input) => {
    if (process.env.RF_LOG) console.log('INPUT', JSON.stringify(input));
    if (input.type === 'keyUp' || input.type === 'char') return; // keyDown / rawKeyDown
    const k = (input.key || '').toLowerCase();
    const ctrl = input.control || input.meta;
    if (k === 'f5' || (ctrl && k === 'r')) {
      e.preventDefault();
      if (!input.isAutoRepeat) wc.reloadIgnoringCache();
      return;
    }
    // 5.2: Ctrl+Shift+D = painel do diagnóstico na tela (F9 saiu: no notebook é tecla de volume e abria sem querer)
    if (ctrl && input.shift && k === 'd') {
      e.preventDefault();
      if (input.isAutoRepeat) return;
      painel = !painel;
      if (painel) { mostraPainel(); diagMedida(); } else escondePainel();
      return;
    }
    // 5.2: Ctrl+Shift+T = teste de desempenho (src/main.js → testeDesempenho): ~45 s, mostra a tabela e grava no diagnóstico
    if (ctrl && input.shift && k === 't') {
      e.preventDefault();
      if (!input.isAutoRepeat) testeDesempenho();
      return;
    }
    // Ctrl+Shift+L = modo leve (F8 saiu pelo mesmo motivo)
    if (ctrl && input.shift && k === 'l') { // 5.2: modo leve liga/desliga (recarrega o jogo)
      e.preventDefault();
      if (input.isAutoRepeat) return;
      leve = !leve; gravarLeve(leve);
      diag(`F8: modo leve ${leve ? 'LIGADO' : 'desligado'}`);
      avisoPendente = `Modo leve ${leve ? 'ligado' : 'desligado'} (F8)`;
      wc.loadURL(inicio());
      return;
    }
    if (k === 'f11' || k === 'f12' || k === 'browserback' || k === 'browserforward' || k === 'browserrefresh' || k === 'browserhome' ||
      (input.alt && (k === 'arrowleft' || k === 'arrowright' || k === 'home')) ||
      (ctrl && ['w', 't', 'n', 'l', 'p', 's', 'o', 'u', 'j', 'h', 'd', 'f', 'g', 'e', 'k', '+', '-', '=', '0', 'tab', 'pageup', 'pagedown', 'f4'].includes(k)) ||
      (ctrl && input.shift && ['i', 'j', 'c', 'delete'].includes(k))) {
      e.preventDefault();
    }
  });

  // se a página do jogo cair, abre de novo sozinha
  wc.on('render-process-gone', () => { setTimeout(() => { if (win && !win.isDestroyed()) win.loadURL(inicio()); }, 500); });

  // sem menu de clique direito
  wc.on('context-menu', (e) => e.preventDefault());

  win.loadURL(inicio());
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const alvo = path.normalize(path.join(JOGO, rel));
    if (!alvo.startsWith(JOGO)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(alvo).toString(), { headers: req.headers }); // 5.2: repassa o Range (música em fluxo)
  });
  leve = lerLeve();
  criarJanela();
  // 5.2: diagnóstico (diagnostico.txt): ao abrir, depois de 20 s e de minuto em minuto
  diagInicio().catch(() => { });
  setTimeout(diagMedida, 20000);
  setInterval(diagMedida, 60000);
  if (process.env.RF_SOM) setTimeout(() => win.webContents.executeJavaScript(`(async () => {
    const m = __rf.music, out = {};
    const nivel = async (ctx, no) => { const an = ctx.createAnalyser(); an.fftSize = 2048; no.connect(an); const d = new Float32Array(2048); let pico = 0;
      for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 50)); an.getFloatTimeDomainData(d); for (const v of d) pico = Math.max(pico, Math.abs(v)); } return pico; };
    out.estado = m.state + ' ' + m.kind + ' ctx=' + (m.ctx && m.ctx.state) + ' fluxo=' + !!(m.src && !m.src.buffer);
    out.picoMusica = m.ctx && m.gain ? await nivel(m.ctx, m.gain) : null;
    out.ganho = m.gain && m.gain.gain.value;
    return JSON.stringify(out);
  })()`, true).then(r => diag('SOM ' + r)).catch(e => diag('SOM falhou ' + e.message)), 12000); // só para teste  if (process.env.RF_TESTE) setTimeout(testeDesempenho, 8000); // só para teste
  if (process.env.RF_FOTO) setTimeout(() => win.webContents.capturePage().then(img => fs.writeFileSync(process.env.RF_FOTO, img.toPNG())).catch(() => { }), +(process.env.RF_FOTO_MS || 4000));
});

app.on('window-all-closed', () => app.quit());
// nada abre janelas novas nem o navegador do sistema
app.on('web-contents-created', (_e, c) => c.setWindowOpenHandler(() => ({ action: 'deny' })));
