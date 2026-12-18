// 5.0 Personagens: rig dos atletas — pontos das juntas e tamanho (altura e largura) de cada parte do corpo.
// Dados em src/data/personagens.js; editor: docs/editor-personagens.html (aba Personagens).
// Usado pelo desenho Pincel/Colagem (src/art/brush.js). Só visual: hitbox e física não mudam.
import RIG from '../data/personagens.js';

export { RIG };

// partes do corpo que dá para reescalar (altura = comprimento do osso, largura = grossura)
export const PARTES = {
  cabeca: { nome: 'Cabeça', altura: 'altura da cabeça', largura: 'largura da cabeça' },
  pescoco: { nome: 'Pescoço', altura: 'comprimento (afasta a cabeça dos ombros)', largura: 'grossura' },
  tronco: { nome: 'Tronco', altura: 'do quadril ao pescoço', largura: 'largura dos ombros, cintura e bermuda' },
  braco: { nome: 'Braço', altura: 'do ombro ao cotovelo', largura: 'grossura' },
  antebraco: { nome: 'Antebraço', altura: 'do cotovelo ao pulso', largura: 'grossura' },
  mao: { nome: 'Mão', altura: 'comprimento', largura: 'largura' },
  coxa: { nome: 'Coxa', altura: 'do quadril ao joelho', largura: 'grossura (e a perna da bermuda)' },
  canela: { nome: 'Canela', altura: 'do joelho ao tornozelo', largura: 'grossura' },
  pe: { nome: 'Pé', altura: 'do tornozelo à ponta', largura: 'altura do pé' },
};
export const PARTE_IDS = Object.keys(PARTES);

// juntas que mudam de lugar (deslocamento x/y). As outras juntas (cotovelo, pulso, joelho, tornozelo,
// ponta do pé, pescoço e cabeça) ficam na ponta dos ossos: arrastá-las muda a altura da parte.
export const JUNTAS = {
  quadril: 'Centro do quadril (corpo todo)',
  ombroF: 'Ombro da frente',
  ombroB: 'Ombro de trás',
  quadrilF: 'Quadril da frente (perna da frente)',
  quadrilB: 'Quadril de trás (perna de trás)',
};
export const JUNTA_IDS = Object.keys(JUNTAS);

// 5.2 Membros: tamanho do membro inteiro (osso, grossura, mão/pé e peças enviadas), crescendo a partir do ombro/quadril
export const MEMBROS = {
  pernaF: { nome: 'Perna da frente', inclui: 'coxa, canela e pé' },
  pernaB: { nome: 'Perna de trás', inclui: 'coxa, canela e pé' },
  bracoF: { nome: 'Braço da frente', inclui: 'braço, antebraço e mão' },
  bracoB: { nome: 'Braço de trás', inclui: 'braço, antebraço e mão' },
};
export const MEMBRO_IDS = Object.keys(MEMBROS);

export const LIMITES = { escala: [0.3, 2.5], desloc: [-40, 40], encaixe: [0, 0.6], membro: [0.5, 1.5] };
// encaixe do pescoço: quanto da base do pescoço fica escondida atrás do tronco (0,25 = o pescoço sai do
// tronco a 25% do comprimento dele, contando da base para cima)
export const ENCAIXE_PESCOCO = 0.25;

// rig neutro (tudo como o jogo desenha sem ajuste)
export function rigNeutro() {
  const partes = {}, juntas = {};
  for (const p of PARTE_IDS) partes[p] = { altura: 1, largura: 1 };
  partes.pescoco.encaixe = ENCAIXE_PESCOCO;
  for (const j of JUNTA_IDS) juntas[j] = { x: 0, y: 0 };
  const membros = {};
  for (const m of MEMBRO_IDS) membros[m] = 1;
  return { pesNoChao: true, partes, juntas, membros };
}
const NEUTRO = rigNeutro();

const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
// rig de um atleta: padrão + ajustes próprios (campo a campo); sem id ou desligado = neutro
export function rigDe(id) {
  if (!RIG || RIG.ligado === false) return NEUTRO;
  const pad = RIG.padrao || {}, own = (id && (RIG.atletas || {})[id]) || {};
  const out = { pesNoChao: RIG.pesNoChao !== false, partes: {}, juntas: {}, membros: {} };
  for (const p of PARTE_IDS) {
    const a = (own.partes || {})[p] || {}, b = (pad.partes || {})[p] || {};
    out.partes[p] = { altura: num(a.altura, num(b.altura, 1)), largura: num(a.largura, num(b.largura, 1)) };
    if (p === 'pescoco') out.partes[p].encaixe = num(a.encaixe, num(b.encaixe, ENCAIXE_PESCOCO));
  }
  for (const j of JUNTA_IDS) {
    const a = (own.juntas || {})[j] || {}, b = (pad.juntas || {})[j] || {};
    out.juntas[j] = { x: num(a.x, num(b.x, 0)), y: num(a.y, num(b.y, 0)) };
  }
  const [m0, m1] = LIMITES.membro;
  for (const m of MEMBRO_IDS) out.membros[m] = Math.max(m0, Math.min(m1, num((own.membros || {})[m], num((pad.membros || {})[m], 1))));
  return out;
}
