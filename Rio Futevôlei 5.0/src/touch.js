// 5.0 Celular: detecção do aparelho e controles de toque.
//   MOBILE  — o jogo está num celular / tablet (ou o endereço tem ?celular; ?celular=0 desliga). No celular só existe o
//             J1 (sem a tela Jogadores), que joga com os controles de toque.
//   Controles (TouchControls): direcional 360º no canto inferior esquerdo (25% de opacidade parado), 6 botões em duas
//             fileiras de 3 formando um arco no canto inferior direito, pausa no canto superior direito e formação no
//             superior esquerdo. Os botões "apertam" as mesmas ações do controle (A, B, C, D, L, R, L2, R2, sel, start),
//             lidas pela porta do J1 em src/input.js (fonte { touch: true }).
//   Editor (TouchEditor): Configurações → Controles → Editor de controles (e docs/index.html → Controles de toque, que
//             abre o jogo com ?celular&controles). O ajuste fica guardado no aparelho; "Gravar no jogo" regrava os
//             valores de fábrica (src/data/toque.js) pelo servidor local.
import DATA from './data/toque.js';
import { EVENTO } from './evento.js';

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const UA = typeof navigator !== 'undefined' ? navigator.userAgent : '';
export const MOBILE = Q.has('celular') ? Q.get('celular') !== '0'
  : /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini/i.test(UA)
    || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1 && typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches);

// nomes dos comandos (editor e ícones)
export const COMANDOS = [
  ['A', 'Golpe forte'], ['B', 'Golpe fraco'], ['C', 'Pulo'], ['D', 'Carrinho'],
  ['L', 'Especial forte (ataque)'], ['R', 'Especial fraco (defesa)'], ['L2', 'Troca o especial de ataque'],
  ['R2', 'Troca o especial de defesa'], ['sel', 'Formação'], ['start', 'Pausa'],
];
const NOME = Object.fromEntries(COMANDOS);

// ---------- ajustes: fábrica (src/data/toque.js) + o que o jogador mudou no aparelho ----------
const KEY = EVENTO ? 'rio-futevolei.toque.evento' : 'rio-futevolei.toque';
const clone = o => JSON.parse(JSON.stringify(o));
const num = (v, d) => (v === '' || v === null || v === undefined || !isFinite(+v) ? d : +v);
function merge(base, over) {
  if (Array.isArray(base)) return base.map((b, i) => (over && over[i] !== undefined ? merge(b, over[i]) : clone(b)));
  if (base && typeof base === 'object') {
    const out = {};
    for (const k of Object.keys(base)) out[k] = over && typeof over === 'object' && k in over ? merge(base[k], over[k]) : clone(base[k]);
    return out;
  }
  return over === undefined || over === null || typeof over !== typeof base ? base : over;
}
export const TQ = (() => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* sem armazenamento */ }
  // mira — 5.0 Celular: segurar um botão de golpe (ou o pulo) e arrastar o dedo mira / move como o direcional (dá para
  // jogar com uma mão): raio = px de arrasto para a direção cheia (0 = desligada). Vale o padrão daqui quando o arquivo
  // de dados ainda não tem a chave.
  return merge({ mira: { raio: 60 }, ...clone(DATA) }, saved);
})();
// comandos em que o botão vira direcional enquanto está apertado
const MIRA_CMDS = ['A', 'B', 'C', 'D', 'L', 'R'];
export function saveTouch() { try { localStorage.setItem(KEY, JSON.stringify(TQ)); } catch { /* cheio ou indisponível */ } }
function resetTouch() {
  const d = clone(DATA);
  for (const k of Object.keys(d)) TQ[k] = d[k];
  try { localStorage.removeItem(KEY); } catch { /* ignora */ }
}

// ---------- estado lido pela porta do J1 (src/input.js) ----------
export const touchState = { cur: {}, tapped: new Set(), x: 0, z: 0, enabled: true, aim: null, aimEnd: false };
const holds = {}; // ação → quantos dedos estão nela
function press(a) { holds[a] = (holds[a] || 0) + 1; touchState.cur[a] = true; touchState.tapped.add(a); }
function release(a) { holds[a] = Math.max(0, (holds[a] || 0) - 1); if (!holds[a]) touchState.cur[a] = false; }
function releaseAll() { for (const a of Object.keys(holds)) holds[a] = 0; touchState.cur = {}; touchState.x = 0; touchState.z = 0; touchState.aim = null; }
// fim do quadro: toques mais rápidos que um quadro já foram contados; a mira do botão solto valeu no quadro do soltar
export function touchEndFrame() { touchState.tapped.clear(); if (touchState.aimEnd) { touchState.aim = null; touchState.aimEnd = false; } }
// lido em Port.poll (src/input.js)
export function readTouch(c, axes) {
  if (!touchState.enabled) return;
  for (const a of Object.keys(touchState.cur)) if (touchState.cur[a]) c[a] = true;
  for (const a of touchState.tapped) c[a] = true;
  // mira arrastando o botão do golpe vale mais que o direcional
  const { x, z } = touchState.aim || touchState;
  if (x || z) { axes.x = x; axes.z = z; }
  // bem inclinado também vale como direcional (menus e seleção)
  if (x < -0.6) c.left = true;
  if (x > 0.6) c.right = true;
  if (z < -0.6) c.up = true;
  if (z > 0.6) c.down = true;
}

// ícone de uma ação nos textos do jogo (estilo 'touch' de src/ui/padIcons.js)
const esc = s => String(s || '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function faceHTML(b) { return b.imagem ? `<img src="${esc(b.imagem)}" alt="">` : esc(b.icone || ''); }
export function touchIcon(action, size = 22) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.62)}px`;
  if (action === 'start') return `<span class="tq-ico" style="${st};background:#1d1a2b">${faceHTML(TQ.pausa)}</span>`;
  if (action === 'sel') return `<span class="tq-ico" style="${st};background:#1d1a2b">${faceHTML(TQ.formacao)}</span>`;
  if (action === 'move') return `<span class="tq-ico" style="${st};background:#1d1a2b">🕹️</span>`;
  const b = TQ.botoes.find(x => x.comando === action);
  if (b) return `<span class="tq-ico" style="${st};background:${esc(b.cor)}">${faceHTML(b)}</span>`;
  return `<span class="tq-ico tq-ico-txt">${esc(NOME[action] || action)}</span>`;
}

// ---------- visual ----------
const CSS = `
body.mobile{touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.tq-root{position:fixed;top:env(safe-area-inset-top,0);left:env(safe-area-inset-left,0);right:env(safe-area-inset-right,0);bottom:env(safe-area-inset-bottom,0);pointer-events:none;z-index:40}
.tq-root>*{position:absolute;pointer-events:auto;touch-action:none}
.tq-root .tq-hide{display:none}
.tq-stick{border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),rgba(29,26,43,.55));border:3px solid rgba(255,255,255,.85);box-sizing:border-box;transition:opacity .15s}
.tq-stick::before{content:'';position:absolute;inset:-35%;border-radius:50%}
.tq-knob{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.45);pointer-events:none}
.tq-btn,.tq-sys{border-radius:50%;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:3px solid rgba(255,255,255,.9);box-shadow:0 3px 10px rgba(0,0,0,.4);line-height:1;color:#fff;overflow:hidden;transition:transform .06s,filter .06s}
.tq-btn img,.tq-sys img,.tq-ico img{width:78%;height:78%;object-fit:contain;pointer-events:none}
.tq-btn.on,.tq-sys.on{transform:scale(.9);filter:brightness(1.35);opacity:1!important}
.tq-sys{background:#1d1a2b}
.tq-ico{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;vertical-align:middle;line-height:1;border:1.5px solid rgba(255,255,255,.85);box-sizing:border-box;overflow:hidden}
.tq-ico-txt{border-radius:6px;padding:0 6px;background:#1d1a2b;color:#fff;font-size:14px;width:auto!important}
body.mobile .buffs.left{left:var(--tq-l,12px)!important}
body.mobile .buffs.right{right:var(--tq-r,12px)!important}
.tq-aim{position:absolute;pointer-events:none!important;border-radius:50%;border:3px dashed rgba(255,255,255,.9);box-sizing:border-box;box-shadow:0 0 0 2px rgba(29,26,43,.35)}
.tq-aim i{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#ffd21a;border:2px solid #1d1a2b;box-sizing:border-box}
.tq-aim b{position:absolute;left:50%;top:50%;height:4px;margin-top:-2px;background:#ffd21a;transform-origin:0 50%;border-radius:2px}
.tq-rotate{position:fixed;inset:0;z-index:95;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:#f4dfae;color:#221433;font:900 20px sans-serif;text-align:center;padding:24px}
.tq-rotate b{font-size:56px}
@media (orientation:portrait){body.mobile .tq-rotate{display:flex}}
.tq-root.editing .tq-btn.sel{outline:4px dashed #ffd21a;outline-offset:4px}
.tq-ed{position:fixed;inset:0;z-index:45;display:none;pointer-events:none;font-family:Nunito,system-ui,sans-serif;color:#fff}
.tq-ed.show{display:block}
.tq-ed .tq-panel{pointer-events:auto;position:absolute;left:50%;top:6px;transform:translateX(-50%);width:min(500px,calc(100vw - 116px));max-height:calc(100vh - 12px);box-sizing:border-box;background:rgba(29,26,43,.93);border:2px solid #ffd21a;border-radius:14px;padding:8px 12px;display:flex;flex-direction:column;gap:6px;overflow:hidden}
.tq-ed .tq-panel.peek{opacity:.18}
.tq-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.tq-tabs b{font-size:17px;margin-right:4px}
.tq-tabs button,.tq-foot button,.tq-chips button,.tq-emo button,.tq-file{font:800 14px Nunito,system-ui,sans-serif;border-radius:9px;border:2px solid rgba(255,255,255,.5);background:#3a335a;color:#fff;padding:5px 10px;min-height:32px}
.tq-tabs button.on,.tq-chips button.on{background:#ffd21a;color:#221433;border-color:#ffd21a}
.tq-rows{display:flex;flex-direction:column;gap:3px}
.tq-row{display:grid;grid-template-columns:minmax(120px,38%) 1fr 58px;align-items:center;gap:8px;font-size:14px;font-weight:700;min-height:28px}
.tq-row input[type=range]{width:100%;height:24px;margin:0}
.tq-row select{font:700 14px Nunito,system-ui,sans-serif;min-height:30px;border-radius:8px}
.tq-row input[type=color]{width:100%;height:28px;border:none;background:none;padding:0}
.tq-row.cmd{grid-template-columns:auto minmax(0,1fr) auto 44px 86px}
.tq-row.cmd select{min-width:0}
.tq-hex{font:700 14px Nunito,system-ui,sans-serif;min-height:28px;width:100%;box-sizing:border-box;border-radius:8px;border:2px solid transparent;padding:0 6px}
.tq-hex.bad{border-color:#ff4d6d}
.tq-row output{text-align:right;font-variant-numeric:tabular-nums}
.tq-chips{display:flex;gap:6px;flex-wrap:wrap}
.tq-chips button{min-width:44px;font-size:17px;padding:1px 6px;min-height:30px}
.tq-emo{display:flex;flex-wrap:wrap;gap:3px}
.tq-emo button{font-size:16px;padding:0;width:30px;min-height:30px}
.tq-emo button.on{background:#ffd21a}
.tq-file{display:inline-flex;align-items:center;cursor:pointer}
.tq-file input{display:none}
.tq-foot{display:flex;gap:8px;justify-content:flex-end;align-items:center}
.tq-foot span{flex:1 1 auto;min-width:0;font-size:14px;font-weight:600;opacity:.85;line-height:1.15}
.tq-foot button{flex:none}
.tq-foot .go{background:#ffd21a;color:#221433;border-color:#ffd21a}
.tq-msg{font-size:14px;min-height:18px;color:#ffd21a}
`;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

export class TouchControls {
  constructor() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    document.body.classList.add('mobile');
    // sem zoom com dois dedos / toque duplo
    const vp = document.querySelector('meta[name=viewport]');
    if (vp) vp.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover');
    this.root = el('div', 'tq-root');
    this.stick = el('div', 'tq-stick'); this.knob = el('div', 'tq-knob'); this.stick.append(this.knob);
    this.btns = TQ.botoes.map((_, i) => { const b = el('div', 'tq-btn'); b.dataset.i = i; return b; });
    this.pause = el('div', 'tq-sys tq-pause'); this.form = el('div', 'tq-sys tq-form');
    this.root.append(this.stick, ...this.btns, this.pause, this.form);
    document.body.append(this.root);
    const rot = el('div', 'tq-rotate', '<b>📱↻</b>Gire o celular para jogar na horizontal');
    document.body.append(rot);
    this.vis = { game: null, pause: null, form: null };
    this.editor = null; // TouchEditor aberto: tocar num botão escolhe o botão (não aperta)
    this.bindStick();
    this.aimEl = el('div', 'tq-aim tq-hide', '<b></b><i></i>'); this.root.append(this.aimEl);
    this.btns.forEach((b, i) => this.bindButton(b, () => TQ.botoes[i].comando, () => { if (this.editor) this.editor.pick(i); }, true));
    this.bindButton(this.pause, () => 'start', () => { if (this.editor) this.editor.pickTop('pausa'); });
    this.bindButton(this.form, () => 'sel', () => { if (this.editor) this.editor.pickTop('formacao'); });
    addEventListener('resize', () => this.layout());
    // 1º toque: tela cheia e horizontal (quando o navegador deixa)
    const full = () => {
      removeEventListener('pointerdown', full, true);
      const d = document.documentElement;
      try {
        const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : null;
        if (p && p.then) p.then(() => { try { const o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(() => {}); } catch { /* ignora */ } }).catch(() => {});
      } catch { /* sem tela cheia */ }
    };
    addEventListener('pointerdown', full, true);
    this.refresh();
  }

  // aim: o botão vira direcional enquanto está apertado (só nos comandos de MIRA_CMDS)
  bindButton(b, action, onEdit, aim = false) {
    const ids = new Set();
    let aimId = null, ox = 0, oy = 0;
    const up = e => {
      if (!ids.has(e.pointerId)) return;
      ids.delete(e.pointerId);
      if (e.pointerId === aimId) { aimId = null; this.aimEl.classList.add('tq-hide'); if (touchState.aim) touchState.aimEnd = true; }
      release(b._act);
      if (!ids.size) b.classList.remove('on');
    };
    if (aim) b.addEventListener('pointermove', e => {
      if (e.pointerId !== aimId) return;
      const R = num(TQ.mira && TQ.mira.raio, 60);
      let dx = (e.clientX - ox) / R, dy = (e.clientY - oy) / R;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      const dead = 0.2, l = Math.min(1, len);
      const arrow = this.aimEl.firstElementChild, dot = this.aimEl.lastElementChild;
      if (l < dead) { // dedo parado no botão: vale o direcional
        if (touchState.aim && !touchState.aimEnd) touchState.aim = null;
        dot.style.transform = ''; arrow.style.width = '0';
        return;
      }
      const k = (l - dead) / (1 - dead) / (l || 1);
      touchState.aim = { x: dx * k, z: dy * k }; touchState.aimEnd = false;
      dot.style.transform = `translate(${dx * R}px,${dy * R}px)`;
      arrow.style.width = (l * R) + 'px'; arrow.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    });
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (this.editor) { if (onEdit) onEdit(); return; }
      try { b.setPointerCapture(e.pointerId); } catch { /* ignora */ }
      ids.add(e.pointerId);
      b._act = action();
      press(b._act);
      b.classList.add('on');
      const R = num(TQ.mira && TQ.mira.raio, 0);
      if (aim && aimId === null && R > 0 && MIRA_CMDS.includes(b._act)) {
        aimId = e.pointerId; ox = e.clientX; oy = e.clientY;
        const r = this.root.getBoundingClientRect();
        Object.assign(this.aimEl.style, { width: 2 * R + 'px', height: 2 * R + 'px', left: (ox - r.left - R) + 'px', top: (oy - r.top - R) + 'px' });
        this.aimEl.firstElementChild.style.width = '0'; this.aimEl.lastElementChild.style.transform = '';
        this.aimEl.classList.remove('tq-hide');
      }
    });
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  }

  bindStick() {
    let id = null;
    const set = e => {
      const r = this.stick.getBoundingClientRect(), rad = r.width / 2;
      let dx = (e.clientX - (r.left + rad)) / rad, dy = (e.clientY - (r.top + rad)) / rad;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      const dead = 0.15, l = Math.min(1, len);
      const k = l < dead ? 0 : (l - dead) / (1 - dead) / (l || 1);
      touchState.x = dx * k; touchState.z = dy * k;
      this.knob.style.transform = `translate(${dx * rad * 0.62}px,${dy * rad * 0.62}px)`;
    };
    const end = e => {
      if (e.pointerId !== id) return;
      id = null; touchState.x = 0; touchState.z = 0;
      this.knob.style.transform = '';
      this.stick.style.opacity = TQ.direcional.opacidadeParado / 100;
    };
    this.stick.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (this.editor || id !== null) return;
      id = e.pointerId;
      try { this.stick.setPointerCapture(id); } catch { /* ignora */ }
      this.stick.style.opacity = TQ.direcional.opacidadeUsando / 100;
      set(e);
    });
    this.stick.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
    this.stick.addEventListener('pointerup', end);
    this.stick.addEventListener('pointercancel', end);
    this.stick.addEventListener('lostpointercapture', end);
  }

  // aparência (ícone, cor, opacidade) e posição
  refresh() {
    TQ.botoes.forEach((c, i) => {
      const b = this.btns[i];
      b.style.background = c.cor;
      b.innerHTML = faceHTML(c);
      b.title = NOME[c.comando] || c.comando;
    });
    this.pause.innerHTML = faceHTML(TQ.pausa);
    this.form.innerHTML = faceHTML(TQ.formacao);
    this.layout();
  }

  layout() {
    const W = this.root.clientWidth || innerWidth, H = this.root.clientHeight || innerHeight;
    // direcional
    const D = TQ.direcional, T = clamp(num(D.tamanho, 150), 60, 400), dm = num(D.margem, 24);
    Object.assign(this.stick.style, { width: T + 'px', height: T + 'px', left: dm + 'px', top: (H - dm - T) + 'px' });
    this.stick.style.opacity = num(D.opacidadeParado, 25) / 100;
    // botões em arco
    const A = TQ.arco, B = TQ.botoes;
    const sz = i => clamp(num(B[i].tamanho, 64), 30, 200);
    const g = num(A.espaco, 10);
    const col = [0, 1, 2].map(k => Math.max(sz(k), sz(k + 3)));
    const u = [0]; u[1] = col[0] / 2 + g + col[1] / 2; u[2] = u[1] + col[1] / 2 + g + col[2] / 2;
    const mid = u[2] / 2;
    const h = (sz(0) + sz(1) + sz(2)) / 6 + (sz(3) + sz(4) + sz(5)) / 6 + num(A.entreFileiras, 8);
    const curv = clamp(num(A.curvatura, 0), -170, 170) * Math.PI / 180;
    const rot = clamp(num(A.inclinacao, 0), -90, 90) * Math.PI / 180;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const k = i % 3, off = i < 3 ? -h / 2 : h / 2;
      let x, y;
      if (Math.abs(curv) < 0.01) { x = u[k] - mid; y = off; }
      else {
        const R = u[2] / curv, phi = (u[k] - mid) / R, rho = R - off;
        x = rho * Math.sin(phi); y = R - rho * Math.cos(phi);
      }
      pts.push({ x: x * Math.cos(rot) - y * Math.sin(rot), y: x * Math.sin(rot) + y * Math.cos(rot), s: sz(i) });
    }
    const maxX = Math.max(...pts.map(p => p.x + p.s / 2)), maxY = Math.max(...pts.map(p => p.y + p.s / 2));
    const m = num(A.margem, 18), ox = W - m - maxX, oy = H - m - maxY;
    pts.forEach((p, i) => Object.assign(this.btns[i].style, {
      width: p.s + 'px', height: p.s + 'px', left: (ox + p.x - p.s / 2) + 'px', top: (oy + p.y - p.s / 2) + 'px',
      fontSize: Math.round(p.s * 0.5) + 'px', opacity: num(A.opacidade, 70) / 100,
    }));
    // pausa (superior direito) e formação (superior esquerdo)
    for (const [e, c, right] of [[this.pause, TQ.pausa, true], [this.form, TQ.formacao, false]]) {
      const s = clamp(num(c.tamanho, 46), 28, 120);
      Object.assign(e.style, { width: s + 'px', height: s + 'px', top: '8px', left: right ? (W - 8 - s) + 'px' : '8px', fontSize: Math.round(s * 0.5) + 'px', opacity: num(c.opacidade, 75) / 100 });
      document.body.style.setProperty(right ? '--tq-r' : '--tq-l', (s + 18) + 'px'); // os efeitos de consumível do alto não ficam embaixo do botão
    }
  }

  // o que aparece: game = direcional e botões · pause / form = botões do alto
  setVisible(game, pause, form) {
    if (this.editor) { game = true; pause = true; form = true; }
    const v = this.vis;
    if (v.game === game && v.pause === pause && v.form === form) return;
    if (v.game && !game) { releaseAll(); this.aimEl.classList.add('tq-hide'); this.knob.style.transform = ''; this.btns.forEach(b => b.classList.remove('on')); }
    v.game = game; v.pause = pause; v.form = form;
    this.stick.classList.toggle('tq-hide', !game);
    this.btns.forEach(b => b.classList.toggle('tq-hide', !game));
    this.pause.classList.toggle('tq-hide', !pause);
    this.form.classList.toggle('tq-hide', !form);
    if (!pause) this.pause.classList.remove('on');
    if (!form) this.form.classList.remove('on');
  }
}

// ---------- editor de controles (no próprio jogo) ----------
const TABS = [['dir', 'Direcional'], ['arco', 'Arco'], ['btn', 'Botões'], ['topo', 'Topo']];
export class TouchEditor {
  constructor(controls) {
    this.c = controls;
    this.el = el('div', 'tq-ed');
    this.el.addEventListener('pointerdown', e => e.stopPropagation());
    this.el.addEventListener('click', e => e.stopPropagation());
    document.body.append(this.el);
    this.tab = 'dir'; this.sel = 0; this.msg = '';
  }
  get open() { return this.el.classList.contains('show'); }
  show(onClose) {
    this.onClose = onClose;
    this.c.editor = this;
    touchState.enabled = false; releaseAll();
    this.c.root.classList.add('editing');
    this.c.setVisible(true, true, true);
    this.el.classList.add('show');
    const hud = document.getElementById('hud'); if (hud) hud.style.visibility = 'hidden'; // só os controles aparecem enquanto edita
    this.msg = '';
    this.render();
  }
  close() {
    this.el.classList.remove('show');
    const hud = document.getElementById('hud'); if (hud) hud.style.visibility = '';
    this.c.editor = null;
    this.c.root.classList.remove('editing');
    this.c.btns.forEach(b => b.classList.remove('sel'));
    touchState.enabled = true; releaseAll();
    const cb = this.onClose; this.onClose = null;
    if (cb) cb();
  }
  pick(i) { this.sel = i; this.tab = 'btn'; this.render(); }
  pickTop(k) { this.topSel = k; this.tab = 'topo'; this.render(); }
  changed() { saveTouch(); this.c.refresh(); }

  render() {
    this.c.btns.forEach((b, i) => b.classList.toggle('sel', this.tab === 'btn' && i === this.sel));
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const p = el('div', 'tq-panel');
    const tabs = el('div', 'tq-tabs', '<b>Editor de controles</b>');
    for (const [id, name] of TABS) {
      const b = el('button', this.tab === id ? 'on' : '', name);
      b.onclick = () => { this.tab = id; this.render(); };
      tabs.append(b);
    }
    p.append(tabs);
    const rows = el('div', 'tq-rows');
    const range = (label, obj, key, min, max, step = 1, unit = '') => {
      const r = el('label', 'tq-row');
      r.append(el('span', '', label));
      const inp = el('input'); Object.assign(inp, { type: 'range', min, max, step, value: num(obj[key], min) });
      const out = el('output', '', num(obj[key], min) + unit);
      inp.oninput = () => { obj[key] = +inp.value; out.textContent = inp.value + unit; this.changed(); };
      // arrastando: o painel fica quase transparente para ver o resultado nos controles
      inp.addEventListener('pointerdown', () => p.classList.add('peek'));
      for (const ev of ['pointerup', 'pointercancel', 'change']) inp.addEventListener(ev, () => p.classList.remove('peek'));
      r.append(inp, out); rows.append(r);
    };
    if (this.tab === 'dir') {
      const D = TQ.direcional;
      range('Opacidade parado', D, 'opacidadeParado', 0, 100, 5, '%');
      range('Opacidade usando', D, 'opacidadeUsando', 10, 100, 5, '%');
      range('Tamanho', D, 'tamanho', 80, 260, 2, 'px');
      range('Distância da borda', D, 'margem', 0, 120, 2, 'px');
    } else if (this.tab === 'arco') {
      const A = TQ.arco;
      range('Arco (curvatura)', A, 'curvatura', -120, 150, 5, '°');
      range('Inclinação', A, 'inclinacao', -80, 80, 5, '°');
      range('Espaço entre botões', A, 'espaco', 0, 50, 1, 'px');
      range('Entre as fileiras', A, 'entreFileiras', 0, 60, 1, 'px');
      range('Distância da borda', A, 'margem', 0, 120, 2, 'px');
      range('Opacidade', A, 'opacidade', 10, 100, 5, '%');
      range('Mira arrastando o botão', TQ.mira, 'raio', 0, 120, 5, 'px'); // 0 = desligada
    } else if (this.tab === 'btn') {
      const chips = el('div', 'tq-chips');
      TQ.botoes.forEach((b, i) => {
        const ch = el('button', i === this.sel ? 'on' : '', `${i < 3 ? '▲' : '▼'}${faceHTML(b)}`);
        ch.title = (i < 3 ? 'fileira de cima, ' : 'fileira de baixo, ') + ['esquerda', 'meio', 'direita'][i % 3];
        ch.onclick = () => { this.sel = i; this.render(); };
        chips.append(ch);
      });
      rows.append(chips);
      const B = TQ.botoes[this.sel];
      // comando e cor na mesma linha
      const cmd = el('div', 'tq-row cmd'); cmd.append(el('span', '', 'Comando'));
      const s = el('select'); s.innerHTML = COMANDOS.map(([k, n]) => `<option value="${k}" ${B.comando === k ? 'selected' : ''}>${n}</option>`).join('');
      s.onchange = () => { B.comando = s.value; this.changed(); };
      const ci = el('input'); Object.assign(ci, { type: 'color', value: /^#[0-9a-f]{6}$/i.test(B.cor) ? B.cor : '#2d6ee0' });
      // cor pelo seletor ou digitada em hex (#1a2b3c ou #abc)
      const hx = el('input', 'tq-hex'); Object.assign(hx, { type: 'text', value: B.cor, maxLength: 7, spellcheck: false, placeholder: '#rrggbb' });
      hx.setAttribute('aria-label', 'Cor em hex');
      ci.oninput = () => { B.cor = ci.value; hx.value = ci.value; hx.classList.remove('bad'); this.changed(); };
      hx.oninput = () => {
        let v = hx.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(ch => ch + ch).join('');
        const ok = /^#[0-9a-f]{6}$/i.test(v);
        hx.classList.toggle('bad', !ok);
        if (ok) { B.cor = v.toLowerCase(); ci.value = B.cor; this.changed(); }
      };
      cmd.append(s, el('span', '', 'Cor'), ci, hx); rows.append(cmd);
      range('Tamanho', B, 'tamanho', 36, 140, 2, 'px');
      rows.append(this.iconPicker(B, TQ.emojis || DATA.emojis));
    } else {
      // pausa e formação: escolhe o botão e ajusta tamanho, opacidade e ícone (emoji ou imagem)
      const key = this.topSel || 'pausa', T = TQ[key];
      const chips = el('div', 'tq-chips');
      for (const [k, n] of [['pausa', 'Pausa'], ['formacao', 'Formação']]) {
        const ch = el('button', k === key ? 'on' : '', `${faceHTML(TQ[k])} ${n}`);
        ch.onclick = () => { this.topSel = k; this.render(); };
        chips.append(ch);
      }
      rows.append(chips);
      range('Tamanho', T, 'tamanho', 30, 100, 2, 'px');
      range('Opacidade', T, 'opacidade', 10, 100, 5, '%');
      rows.append(this.iconPicker(T, TQ.emojisTopo || DATA.emojisTopo || TQ.emojis));
    }
    p.append(rows);
    if (this.msg) p.append(el('div', 'tq-msg', this.msg));
    const foot = el('div', 'tq-foot', `<span>${this.tab === 'btn' || this.tab === 'topo' ? 'toque num botão para escolher' : 'guardado neste aparelho'}</span>`);
    const reset = el('button', '', 'Padrão');
    reset.title = 'volta aos valores de fábrica (src/data/toque.js)';
    reset.onclick = () => { resetTouch(); this.c.refresh(); this.msg = 'Voltou ao padrão de fábrica'; this.render(); };
    foot.append(reset);
    if (local) {
      const gw = el('button', '', 'Gravar no jogo');
      gw.title = 'regrava os valores de fábrica (src/data/toque.js) pelo servidor local';
      gw.onclick = () => this.saveToGame();
      foot.append(gw);
    }
    const done = el('button', 'go', 'Pronto');
    done.onclick = () => this.close();
    foot.append(done);
    p.append(foot);
    this.el.replaceChildren(p);
  }

  // ícone de um botão: emojis da lista, enviar imagem ou tirar a imagem
  iconPicker(B, list) {
    const emo = el('div', 'tq-emo');
    for (const e of list) {
      const b = el('button', !B.imagem && B.icone === e ? 'on' : '', e);
      b.onclick = () => { B.icone = e; B.imagem = ''; this.changed(); this.render(); };
      emo.append(b);
    }
    const up = el('label', 'tq-file', 'Enviar imagem');
    const fi = el('input'); Object.assign(fi, { type: 'file', accept: 'image/*' });
    fi.onchange = () => { const f = fi.files && fi.files[0]; if (f) this.loadImage(f, B); };
    up.append(fi); emo.append(up);
    if (B.imagem) { const x = el('button', '', 'Tirar imagem'); x.onclick = () => { B.imagem = ''; this.changed(); this.render(); }; emo.append(x); }
    return emo;
  }

  // imagem do aparelho → quadrada, até 128 px (guardada como data URL)
  loadImage(file, B) {
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const n = 128, cv = document.createElement('canvas'); cv.width = n; cv.height = n;
        const k = Math.min(n / img.width, n / img.height), w = img.width * k, h = img.height * k;
        cv.getContext('2d').drawImage(img, (n - w) / 2, (n - h) / 2, w, h);
        B.imagem = cv.toDataURL('image/png');
        this.changed(); this.render();
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  async saveToGame() {
    const out = clone(TQ);
    try {
      const r = await fetch('/api/dados/toque', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: JSON.stringify(out, null, 2) }) });
      const j = await r.json().catch(() => ({}));
      this.msg = r.ok && j.ok ? 'Gravado em src/data/toque.js (novo padrão de fábrica)' : 'Não gravou: ' + (j.error || r.status);
    } catch (e) { this.msg = 'Não gravou: abra o jogo pelo servidor local (Abrir Rio Futevolei 5.0.bat)'; }
    this.render();
  }
}
