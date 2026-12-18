// 5.0: textos do jogo editáveis (editor: docs/editor-textos.html; dados: src/data/textos.js).
// O catálogo lista os textos fixos do código (menus, partida, tutorial, narração e falas do Modo História…)
// pelo texto original. Quando um texto é editado, o jogo troca o original pelo novo na tela, com a formatação:
//   [b]negrito[/b] · [i]itálico[/i] · [u]sublinhado[/u] · [s]tachado[/s] · [sombra]sombra[/sombra]
//   [cor=#ff0000]cor[/cor] · [fonte=Lilita One]fonte[/fonte] · [colorido=#ff0000,#0000ff]degradê animado[/colorido]
// {1}, {2}… são os valores que o jogo coloca no texto (nome, pontos, dinheiro…): podem mudar de lugar, não somem.
// A troca é feita na página (MutationObserver): vale para todo texto que o jogo põe na tela como texto
// (não vale para o que é desenhado no canvas, como as placas da rua).
import TEXTOS from './data/textos.js';
import { fitInto } from './ui/fit.js';

const TAGS = /\[(\/?)(b|i|u|s|sombra|cor|fonte|colorido)(?:=([^\]]*))?\]/gi;
const okColor = c => /^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i.test(String(c || '').trim()) ? String(c).trim() : null;
const okFont = f => /^[\w À-ÿ'-]{1,40}$/.test(String(f || '').trim()) ? String(f).trim().replace(/'/g, '') : null;

// estilo (CSS) de cada marca
function styleOf(tag, arg) {
  const E = TEXTOS.estilos || {};
  switch (tag) {
    case 'b': return 'font-weight:900';
    case 'i': return 'font-style:italic';
    case 'u': return 'text-decoration:underline';
    case 's': return 'text-decoration:line-through';
    case 'sombra': {
      const s = E.sombra || {}, c = okColor(arg) || okColor(s.cor) || '#000';
      return `text-shadow:${+s.x || 0}px ${+s.y || 0}px ${+s.desfoque || 0}px ${c}`;
    }
    case 'cor': { const c = okColor(arg); return c ? `color:${c}` : ''; }
    case 'fonte': { const f = okFont(arg); return f ? `font-family:'${f}',sans-serif` : ''; }
    case 'colorido': {
      const [a, b] = String(arg || '').split(',').map(okColor);
      return `--tx-c1:${a || '#ff3d6e'};--tx-c2:${b || '#ffd23d'}`;
    }
  }
  return '';
}

// texto com marcas → HTML (marcas sem par são fechadas no fim; marca fechada fora de ordem reabre as de dentro)
export function formata(text) {
  const src = String(text ?? '');
  if (!src.includes('[')) return src;
  let out = '', last = 0;
  const stack = [];
  const open = (t, a) => `<span class="tx-${t}" style="${styleOf(t, a)}">`;
  src.replace(TAGS, (m, close, tag, arg, at) => {
    out += src.slice(last, at); last = at + m.length;
    tag = tag.toLowerCase();
    if (!close) { stack.push([tag, arg]); out += open(tag, arg); return m; }
    const i = stack.map(x => x[0]).lastIndexOf(tag);
    if (i < 0) return m; // fecha algo que não abriu: some
    const inner = stack.splice(i);
    out += '</span>'.repeat(inner.length);
    for (const [t, a] of inner.slice(1)) { stack.push([t, a]); out += open(t, a); }
    return m;
  });
  out += src.slice(last) + '</span>'.repeat(stack.length);
  return out;
}
// tira as marcas (texto puro)
export const semMarcas = t => String(t ?? '').replace(TAGS, '');

// CSS das marcas (uma vez por página)
export function cssTextos(doc = document) {
  if (doc.getElementById('tx-css')) return;
  const v = Math.max(0.2, +((TEXTOS.estilos || {}).colorido || {}).velocidade || 2);
  const st = doc.createElement('style'); st.id = 'tx-css';
  st.textContent = `.tx-colorido{background:linear-gradient(90deg,var(--tx-c1),var(--tx-c2),var(--tx-c1));background-size:200% 100%;
-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:tx-colorido ${v}s linear infinite}
.tx-colorido .tx-sombra,.tx-sombra .tx-colorido{text-shadow:none}
@keyframes tx-colorido{from{background-position:0% 50%}to{background-position:-200% 50%}}`;
  doc.head.appendChild(st);
}

// ---------- troca na tela ----------
const norm = s => s.replace(/\s+/g, ' ').trim();
const reEsc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(?!\d+\})|(?<!\{\d+)\}/g, '\\$&');
let fixos = null, moldes = null;
function monta() {
  fixos = new Map(); moldes = [];
  const add = it => {
    if (!it || typeof it.texto !== 'string' || !it.original || it.texto === it.original) return;
    const o = norm(it.original);
    if (/\{\d+\}/.test(o)) {
      let re; try { re = new RegExp('^' + reEsc(o).replace(/\{(\d+)\}/g, (_, n) => `(?<v${n}>.+?)`) + '$'); } catch { return; }
      moldes.push({ re, texto: it.texto });
    } else fixos.set(o, it.texto);
  };
  for (const g of TEXTOS.grupos || []) for (const p of g.partes || []) for (const it of p.itens || []) add(it);
  for (const it of TEXTOS.extras || []) add(it);
}
// texto da tela → texto editado (ou null se não foi editado)
export function trocaTexto(t) {
  if (!fixos) monta();
  const k = norm(t);
  if (!k) return null;
  if (fixos.has(k)) return fixos.get(k);
  for (const m of moldes) {
    const r = k.match(m.re);
    if (r) return m.texto.replace(/\{(\d+)\}/g, (s, n) => (r.groups && r.groups['v' + n] !== undefined ? r.groups['v' + n] : s));
  }
  return null;
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'CANVAS', 'svg']);
const feitos = new WeakMap(); // nó de texto → valor que nós pusemos (não troca de novo)
function trocaNo(node, refit) {
  const v = node.nodeValue;
  if (!v || feitos.get(node) === v) return;
  const pai = node.parentNode;
  if (!pai || SKIP.has(pai.nodeName) || (pai.closest && pai.closest('.tx-novo'))) return;
  const novo = trocaTexto(v);
  if (novo == null) return;
  const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
  if (!novo.includes('[')) { const nv = lead + novo + trail; feitos.set(node, nv); node.nodeValue = nv; }
  else {
    const span = document.createElement('span');
    span.className = 'tx-novo';
    span.innerHTML = formata(novo);
    pai.replaceChild(span, node);
    if (lead) span.before(lead);
    if (trail) span.after(trail);
  }
  const fit = pai.closest && pai.closest('.fit-in');
  if (fit) refit.add(fit);
}
function varre(root, refit) {
  if (root.nodeType === 3) { trocaNo(root, refit); return; }
  if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nos = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) nos.push(n);
  for (const n of nos) trocaNo(n, refit);
}
// liga a troca em toda a página (main.js chama uma vez)
export function instalaTextos(root = document.body) {
  monta();
  cssTextos();
  if (!fixos.size && !moldes.length) return; // nada editado: não observa nada
  const refit = new Set();
  const reencaixa = () => { for (const f of refit) if (f.parentElement) fitInto(f.parentElement, f); refit.clear(); };
  varre(root, refit); reencaixa();
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') trocaNo(m.target, refit);
      else for (const n of m.addedNodes) varre(n, refit);
    }
    reencaixa();
  }).observe(root, { childList: true, subtree: true, characterData: true });
}
