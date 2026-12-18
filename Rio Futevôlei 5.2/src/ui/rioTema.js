// 5.0: interface carioca — liga o tema de styles-rio.css por cima do estilo Colagem.
// Tudo vem de src/data/colagem.js → "interface" (editor: docs/editor-visual.html → Interface carioca).
// Não mexe na lógica dos menus: só põe classes/variáveis no <body> e marca a tela que acabou de abrir
// (para a animação de entrada tocar uma vez por tela, e não a cada movimento do cursor).
import COL from '../data/colagem.js';

const PADRAO = {
  ligado: true, calcadao: true, bola: true, animacoes: true, tempoEntrada: 320,
  cores: { sol: '#ffd21a', mar: '#0f8fa6', marFundo: '#0b2747', laranja: '#ff7a2e', verde: '#13914f', rosa: '#ff3d8b', pedraEscura: '#1a1622', pedraClara: '#fbf6e8', placa: '#1d4fa3' },
  // estilo dos botões, títulos e logo: 'calcadao' (original da 5.0) | 'porDoSol' (Pôr do Sol no Arpoador, styles-pordosol.css).
  // Os fundos das telas são os mesmos nos dois.
  estilo: 'calcadao',
  porDoSol: { manga: '#ffb23e', lagoa: '#0e7c74', coral: '#ff6f59', lilas: '#8e7cf0', rosa: '#ff8fb1', ameixa: '#3a1f3d', creme: '#fff6ea', voltar: '#ffe1d9' },
};
const svgUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// ondas do calçadão de Copacabana (pedra portuguesa preta e branca)
export function ondaSVG(escura, clara) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='24' viewBox='0 0 60 24'><rect width='60' height='24' fill='${clara}'/>` +
    `<path d='M0 8 C15 0 15 0 30 8 S45 16 60 8 V16 C45 24 45 24 30 16 S15 8 0 16Z' fill='${escura}'/></svg>`;
}
// bola de futevôlei: gomos verde, amarelo e azul com costura escura
export function bolaSVG(c) {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>` +
    `<circle cx='32' cy='32' r='29' fill='${c.sol}' stroke='${c.pedraEscura}' stroke-width='4'/>` +
    `<path d='M32 3 C18 14 18 50 32 61 C14 56 5 44 5 32 C5 18 16 6 32 3Z' fill='${c.verde}'/>` +
    `<path d='M61 32 C50 20 20 22 9 46 C16 56 26 61 32 61 C48 61 60 49 61 32Z' fill='${c.placa}'/>` +
    `<path d='M32 3 C18 14 18 50 32 61 M61 32 C50 20 20 22 9 46' fill='none' stroke='${c.pedraEscura}' stroke-width='3'/>` +
    `<circle cx='32' cy='32' r='29' fill='none' stroke='${c.pedraEscura}' stroke-width='4'/>` +
    `<ellipse cx='22' cy='17' rx='7' ry='4' fill='#fff' opacity='.55' transform='rotate(-30 22 17)'/></svg>`;
}

export function aplicarTema(cfg = COL.interface) {
  const t = { ...PADRAO, ...(cfg || {}), cores: { ...PADRAO.cores, ...((cfg && cfg.cores) || {}) }, porDoSol: { ...PADRAO.porDoSol, ...((cfg && cfg.porDoSol) || {}) } };
  const b = document.body, r = document.documentElement.style, c = t.cores;
  b.classList.toggle('ui-rio', !!t.ligado);
  b.classList.toggle('rio-calcadao', !!t.ligado && !!t.calcadao);
  b.classList.toggle('rio-bola', !!t.ligado && !!t.bola);
  b.classList.toggle('rio-anima', !!t.ligado && !!t.animacoes);
  b.classList.toggle('rio-pordosol', !!t.ligado && t.estilo === 'porDoSol');
  for (const [k, v] of Object.entries(t.porDoSol)) r.setProperty('--pds-' + k, v);
  r.setProperty('--rio-sol', c.sol); r.setProperty('--rio-mar', c.mar); r.setProperty('--rio-mar-fundo', c.marFundo);
  r.setProperty('--rio-laranja', c.laranja); r.setProperty('--rio-verde', c.verde); r.setProperty('--rio-rosa', c.rosa);
  r.setProperty('--rio-pedra-e', c.pedraEscura); r.setProperty('--rio-pedra-c', c.pedraClara); r.setProperty('--rio-placa', c.placa);
  r.setProperty('--rio-entrada', Math.max(80, Math.min(1200, +t.tempoEntrada || 320)) + 'ms');
  r.setProperty('--rio-onda', svgUrl(ondaSVG(c.pedraEscura, c.pedraClara)));
  r.setProperty('--rio-bola', svgUrl(bolaSVG(c)));
  return t;
}

// marca a tela que acabou de abrir: data-rio-tela (nome da tela) e data-rio-in (só durante a entrada)
function vigiarTelas() {
  const hud = document.getElementById('hud');
  if (!hud) return;
  const marcar = (el, nome) => {
    if (el._rioTela === nome) return;
    el._rioTela = nome;
    el.dataset.rioTela = nome || '';
    if (!nome) return;
    el.setAttribute('data-rio-in', '');
    el.style.setProperty('--rio-dt', '0ms');
    el._rioT0 = performance.now(); el._rioConteudo = el.firstElementChild; el._rioFoco0 = undefined; el._rioPassou = null;
    clearTimeout(el._rioT);
    el._rioT = setTimeout(() => el.removeAttribute('data-rio-in'), 1200);
  };
  // 5.0: o menu é redesenhado a cada movimento do cursor. Durante a entrada, os papéis novos continuam a
  // animação de onde estavam (atraso negativo = tempo já passado), e os que o cursor já visitou aparecem
  // prontos (data-rio-ja) — sem sumir e voltar
  const continuar = ov => {
    if (!ov.hasAttribute('data-rio-in')) return;
    const foco = ov.querySelector('.focus[data-idx]'), fi = foco ? foco.dataset.idx : null;
    if (ov._rioFoco0 === undefined) ov._rioFoco0 = fi;
    else if (fi !== ov._rioFoco0 && !ov._rioPassou) ov._rioPassou = new Set([ov._rioFoco0]);
    if (ov._rioPassou && fi != null) ov._rioPassou.add(fi);
    if (ov.firstElementChild === ov._rioConteudo) return;
    ov._rioConteudo = ov.firstElementChild;
    ov.style.setProperty('--rio-dt', Math.round(performance.now() - ov._rioT0) + 'ms');
    if (ov._rioPassou) for (const e of ov.querySelectorAll('[data-idx].menu-btn, [data-idx].menu-row')) if (ov._rioPassou.has(e.dataset.idx)) e.setAttribute('data-rio-ja', '');
  };
  const olhar = () => {
    const h = window.__rf && window.__rf.hud;
    const ov = hud.querySelector('.overlay');
    if (ov) marcar(ov, ov.classList.contains('show') ? (h && h.screen ? h.screen + ':' + ((h.stack && h.stack.length) || 0) : 'menu') : '');
    if (ov) continuar(ov);
    for (const sel of ['.select', '.join']) {
      const el = hud.querySelector(sel);
      if (el) marcar(el, el.classList.contains('show') ? sel.slice(1) + (el.classList.contains('vs') ? '-vs' : '') : '');
    }
  };
  new MutationObserver(olhar).observe(hud, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  olhar();
}

aplicarTema();
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', vigiarTelas); else vigiarTelas();
