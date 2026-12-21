// 5.2: reconhece o modelo do controle (fabricante + modelo) e devolve a ordem certa dos botões, sem precisar calibrar.
// Dados em src/data/controles.js (editor: docs/editor-controles.html). Quem usa: padProfile em src/input.js.
import DADOS from './data/controles.js';

// posição de cada botão no texto "botoes" → índice padrão do navegador (0 baixo · 1 direita · 2 esquerda · 3 cima ·
// 4 L1 · 5 R1 · 6 L2 · 7 R2 · 8 Select · 9 Start · 10 L3 · 11 R3 · 12 cima · 13 baixo · 14 esquerda · 15 direita)
export const POSICOES = ['✕ / A (baixo)', '○ / B (direita)', '□ / X (esquerda)', '△ / Y (cima)', 'L1 / LB', 'R1 / RB', 'L2 / LT', 'R2 / RT', 'Select', 'Start', 'L3', 'R3', '▲', '▼', '◀', '▶'];

// fabricante:modelo do controle ("0079:0006"), tirado do nome que o navegador dá:
//   Chrome / Edge: "Generic USB Joystick (Vendor: 0079 Product: 0006)" · Firefox: "79-6-Generic USB Joystick"
export function modeloDe(id) {
  id = String(id || '');
  const m = /vendor:\s*([0-9a-f]{1,4})\s+product:\s*([0-9a-f]{1,4})/i.exec(id) || /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(id);
  return m ? (m[1].padStart(4, '0') + ':' + m[2].padStart(4, '0')).toLowerCase() : null;
}

// "2 1 3 0 4 5…" → { botão do controle: índice padrão }
export function mapaDe(botoes) {
  const map = {};
  String(botoes || '').trim().split(/\s+/).forEach((b, i) => { if (/^\d+$/.test(b) && i < POSICOES.length && map[b] === undefined) map[b] = i; });
  return map;
}

// lista de modelos em memória: "0079:0006" → texto dos botões
let lista = null;
function modelos() {
  if (lista) return lista;
  lista = new Map();
  for (const m of DADOS.mapas || []) for (const g of String(m.ids).split(/\s+/)) {
    const [v, ps] = g.split(':');
    for (const p of (ps || '').split(',')) if (p) lista.set(`${v}:${p}`.toLowerCase(), m.botoes);
  }
  return lista;
}

// ordem dos botões do controle: { botoes, map, de: 'meus' | 'lista' | 'nome' } ou null (desconhecido)
const feitos = new Map(); // lembra por nome do controle (é consultado a cada quadro)
export function reconhece(id, dados = DADOS) {
  if (dados === DADOS && feitos.has(id)) return feitos.get(id);
  const mod = modeloDe(id), meu = mod && (dados.meus || {})[mod];
  let botoes = null, de = null;
  if (meu && meu.botoes) { botoes = meu.botoes; de = 'meus'; }
  else if (mod && modelos().has(mod)) { botoes = modelos().get(mod); de = 'lista'; }
  else { const n = (dados.nomes || []).find(x => new RegExp(x.busca, 'i').test(id || '')); if (n) { botoes = n.botoes; de = 'nome'; } }
  const out = botoes ? { botoes, map: mapaDe(botoes), de } : null;
  if (dados === DADOS) feitos.set(id, out);
  return out;
}
