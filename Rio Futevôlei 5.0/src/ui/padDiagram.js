// 5.0: desenho do controle (arte do joystick) com o ícone de cada botão na posição real e, dos lados, o que
// cada botão faz. Usado na escolha do modo de controle e na tela de Comandos.
// Arte e posições: src/data/partida5.js → controle.desenho (editor da Partida → aba Controle).
//   pontos: botão (índice padrão do navegador: 0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 View ·
//   9 Menu · 10 analógico esquerdo · 11 analógico direito · dpad direcional) → [x, y] em pixels da imagem
//   (y negativo = acima da imagem, para os gatilhos, que ficam atrás do controle)
import { V5, padIndex } from '../v5.js';
import { padIcon, padGlyph } from './padIcons.js';

export const DIAGRAM_DEFAULT = {
  mostrar: true,
  imagem: 'assets/ui/controle.png',
  largura: 1518, altura: 993,
  pontos: { 0: [1163, 373], 1: [1258, 282], 2: [1062, 282], 3: [1157, 190], 4: [352, 58], 5: [1166, 58], 6: [300, -40], 7: [1218, -40],
    8: [613, 255], 9: [907, 255], 10: [383, 270], 11: [960, 478], dpad: [565, 490] },
};
export const diagramCfg = () => {
  const d = (V5.controle && V5.controle.desenho) || {};
  return { ...DIAGRAM_DEFAULT, ...d, pontos: { ...DIAGRAM_DEFAULT.pontos, ...(d.pontos || {}) } };
};
const isKb = style => !(style === 'ps' || style === 'xbox');

// linhas da tela de Comandos para o modo de controle ('novo' = Padrão | 'classico')
//   [rótulo, ações] — as ações seguidas formam o comando (L2 + L), e a mesma ação duas vezes = dois toques
export function commandRows(mode) {
  return [
    ['Mover', ['move']],
    ['Ataque (segure)', ['A']], ['Defesa (segure)', ['B']], ['Pulo', ['C']], ['Carrinho', ['D']],
    ...(mode === 'novo'
      ? [['Especial de ataque', ['L']], ['Especial de defesa', ['R']], ['Trocar ataque', ['L2', '+', 'L']], ['Trocar defesa', ['L2', '+', 'R']], ['Formação', ['R2']], ['Ajudas visuais', ['sel']]]
      : [['Ataque 50%', ['L', 'L']], ['Ataque 100%', ['A', 'A']], ['Defesa 50%', ['R', 'R']], ['Defesa 100%', ['B', 'B']], ['Formação', ['R2']], ['Ajudas visuais', ['L2']]]),
    ['Pausa', ['start']],
  ];
}

// botão físico de uma ação (o que o jogo usa de verdade, com a troca de botões do editor)
const btnOf = a => (a === 'sel' ? 8 : a === 'move' ? 10 : padIndex(a));

// HTML do desenho; null no teclado (aí a tela mostra a lista de teclas, como antes)
export function padDiagramHTML(style, rows) {
  const cfg = diagramCfg();
  if (isKb(style) || cfg.mostrar === false) return null;
  const W = +cfg.largura || 1518, H = +cfg.altura || 993;
  const pt = k => cfg.pontos[k] || [W / 2, H / 2];
  const used = new Set();
  const side = { l: [], r: [] };
  for (const [label, acts] of rows) {
    const keys = acts.filter(a => a !== '+');
    keys.forEach(a => { used.add(btnOf(a)); if (a === 'move') used.add('dpad'); });
    const anchor = btnOf(keys[keys.length - 1]);
    const [x, y] = pt(anchor);
    const icons = acts.map(a => (a === '+' ? '<em>+</em>' : padIcon(a, style, 22))).join('');
    (x < W / 2 ? side.l : side.r).push({ x, y, html: `<div class="pdg-row"><i>${icons}</i><b>${label}</b></div>` });
  }
  // tela baixa: um lado com linhas demais passa as mais perto do meio para o outro lado (não cabe numa coluna só)
  if (typeof innerHeight === 'number' && innerHeight < 520) {
    const all = rows.length, max = Math.ceil(all / 2);
    const [big, small] = side.r.length > side.l.length ? [side.r, side.l] : [side.l, side.r];
    big.sort((a, b) => (big === side.r ? a.x - b.x : b.x - a.x));
    while (big.length > max) small.push(big.shift());
  }
  const col = list => list.sort((a, b) => a.y - b.y).map(r => r.html).join('');
  const mark = k => {
    const [x, y] = pt(k);
    const ico = k === 'dpad' || k === 10 ? '<span class="pad-pill">✥</span>' : padGlyph(k, style, 26) || `<span class="pad-pill">${k === 11 ? (style === 'ps' ? 'R3' : 'RS') : '?'}</span>`;
    return `<span class="pdg-b" style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%">${ico}</span>`;
  };
  return `<div class="pdg">
    <div class="pdg-col l">${col(side.l)}</div>
    <div class="pdg-pad" style="aspect-ratio:${W} / ${H}"><img src="${cfg.imagem}" alt="Controle" draggable="false">${[...used].map(mark).join('')}</div>
    <div class="pdg-col r">${col(side.r)}</div>
  </div>`;
}
