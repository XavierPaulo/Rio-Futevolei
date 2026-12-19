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
const INICIO = 'app://evento/index.html?evento';
let win = null;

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
  wc.on('did-finish-load', () => { wc.setZoomFactor(1); wc.setVisualZoomLevelLimits(1, 1).catch(() => {}); });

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
    if (k === 'f11' || k === 'f12' || k === 'browserback' || k === 'browserforward' || k === 'browserrefresh' || k === 'browserhome' ||
      (input.alt && (k === 'arrowleft' || k === 'arrowright' || k === 'home')) ||
      (ctrl && ['w', 't', 'n', 'l', 'p', 's', 'o', 'u', 'j', 'h', 'd', 'f', 'g', 'e', 'k', '+', '-', '=', '0', 'tab', 'pageup', 'pagedown', 'f4'].includes(k)) ||
      (ctrl && input.shift && ['i', 'j', 'c', 'delete'].includes(k))) {
      e.preventDefault();
    }
  });

  // se a página do jogo cair, abre de novo sozinha
  wc.on('render-process-gone', () => { setTimeout(() => { if (win && !win.isDestroyed()) win.loadURL(INICIO); }, 500); });

  // sem menu de clique direito
  wc.on('context-menu', (e) => e.preventDefault());

  win.loadURL(INICIO);
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const alvo = path.normalize(path.join(JOGO, rel));
    if (!alvo.startsWith(JOGO)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(alvo).toString());
  });
  criarJanela();
});

app.on('window-all-closed', () => app.quit());
// nada abre janelas novas nem o navegador do sistema
app.on('web-contents-created', (_e, c) => c.setWindowOpenHandler(() => ({ action: 'deny' })));
