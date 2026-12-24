// Modo Tilt: em qualquer toque, dois botões e mira em 360°.
//   □ (A; X no Xbox)  = no chão, bola rápida, longa e menos precisa (seta vermelha e comprida);
//                       no ar, cortada saindo a 45°
//   ○ (B; B no Xbox)  = no chão, bola alta, curta, precisa e lenta (seta azul e achatada);
//                       no ar, vai direto para a região do parceiro (sem pausa)
//   ✕ (C; A no Xbox)  = pulo · △ (D) = carrinho
//   LB / RB (um toque; o nível vem da barra) = especial de ataque / de defesa (5.0; o toque duplo foi removido)
// O golpe muda de nome e animação conforme o toque, mas a bola é a do botão.
// Segurando o botão, a hitbox aparece (o atleta ainda anda, um pouco mais devagar). Se a bola
// entra nela, o tempo para, a tela escurece (fora atletas, rede e linhas) e uma seta aponta para a
// rede; o direcional (cima, baixo, esquerda, direita, diagonais ou o ângulo do analógico) vira a
// seta para aquela direção, girando até lá (360°). Ao soltar o botão a bola sai na direção escolhida.
// Os valores editáveis (bolas, nomes, especiais) ficam em src/data/tilt.js.
import TILT_DATA from './data/tilt.js';
import { V5 } from './v5.js';

export const TILT = {
  data: JSON.parse(JSON.stringify(TILT_DATA)), // vivo: o editor troca e a próxima bola já usa
  band: [0, 2.4],          // altura da bola (m dos pés) que a hitbox pega — golpes normais dos dois botões
  doubleTap: 0.3,          // s entre dois toques para valer como especial
};
// 5.2: master das hitboxes (src/data/tilt.js → hitboxMaster; editor de golpes → Golpes do jogo): multiplica
// o alcance e a largura da hitbox de todos os golpes. Sem valor = 1 (como antes).
export const hitboxMaster = () => { const v = +TILT.data.hitboxMaster; return v > 0 ? v : 1; };
// 5.2 assinatura de altura (src/data/tilt.js → alturaVariacao, em %; editor de golpes → Golpes do jogo): a altura
// máxima definida no editor é a média e a bola nunca sai dela mais que isto, para cima ou para baixo.
export const alturaVar = () => { const v = TILT.data.alturaVariacao; return v == null || v === '' || !isFinite(+v) ? 0.3 : Math.max(0, +v) / 100; };
// a altura de referência de uma bola: apex; no X do ar (ângulo), a que o editor mostra (contato a 2,2 m)
export const ALTURA_CONTATO_AR = 2.2;
export const alturaRef = c => (c.angle && !c.apex ? ALTURA_CONTATO_AR + c.dist * Math.tan(c.angle * Math.PI / 180) / 4 : +c.apex || 3);
// 5.0: cada seta da mira (A = ataque, B = defesa, S = especial) tem os seus valores, editáveis no editor
// da Partida → aba "Setas de ataque" (partida5 controle.mira.seta.A / .B / .S). Sem valor = os de sempre.
export const SETA_KINDS = ['A', 'B', 'S'];
const SETA_BASE = {
  cor: '#ff3b4f',         // seta e área onde a bola cai
  giro: 360,              // velocidade de rotação (°/s)
  inicio: 0.7,            // tamanho no começo da pausa (× a distância da bola)
  fim: 1.4,               // tamanho no fim do crescimento (× a distância)
  tempo: 1,               // s até chegar ao tamanho do fim (velocidade de crescimento)
  curva: 2,               // jeito de crescer: progresso = (t / tempo) ^ curva (1 = constante, 2 = acelera no fim)
  areaInicio: 0.8,        // área onde a bola cai, no começo (× o raio)
  areaFim: 1.3,           // e no fim
  tremorMax: 0.2,         // câmera treme enquanto a seta cresce, até isto
  tremorSome: 0.5,        // s para o tremor sumir depois de soltar
  largura: 0.2,           // largura do corpo da seta (m)
  pontaComprimento: 0.9,  // comprimento máximo da ponta (m)
  pontaFracao: 0.4,       // a ponta nunca passa desta fração do comprimento da seta
  pontaLargura: 2.2,      // largura da ponta = largura do corpo × isto + pontaExtra
  pontaExtra: 0.3,        // (m)
  comprimentoMin: 0.8,    // seta nunca menor que isto (m)
  recuoPonta: 0.5,        // a ponta para antes do centro da área: este tanto × o raio
  opacidade: 0.92,        // seta
  areaOpacidade: 0.28,    // preenchimento da área
  aroOpacidade: 0.95,     // contorno da área
  aroEspessura: 0.08,     // espessura do contorno (× raio da área)
  aparecer: 0,            // s para a seta inteira (com a área) ir de invisível à transparência dela (0 = de uma vez)
  sumir: 0,               // s para a seta inteira sumir aos poucos depois da pausa (0 = de uma vez; o jogo já continua)
  origem: 'atleta',       // em volta de onde a seta gira (e de onde sai a distância): 'atleta' (pés) ou 'bola' (chão embaixo da bola)
  afastamento: 0,         // a seta começa a ser desenhada este tanto (m) depois da origem (só visual; a ponta não muda)
};
export const SETA_PADRAO = {
  A: { ...SETA_BASE, cor: '#ff3b4f', largura: 0.2 },  // ataque: vermelha e fina
  B: { ...SETA_BASE, cor: '#3d8bff', largura: 0.7 },  // defesa: azul e larga
  S: { ...SETA_BASE, cor: '#ffc21a', largura: 0.45 }, // especial: dourada
};
// nomes antigos (valores que valiam para as três setas juntas) → nomes de cada seta
const SETA_ANTIGO = { giro: 'giro', setaInicio: 'inicio', setaFim: 'fim', setaTempo: 'tempo', setaCurva: 'curva', areaInicio: 'areaInicio', areaFim: 'areaFim', tremorMax: 'tremorMax', tremorSome: 'tremorSome' };
const numOr = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);
// 5.0: os valores de uma seta, completos (lê também o formato antigo, com os valores juntos)
export function setaCfgFrom(mira, kind) {
  mira = mira || {};
  const all = mira.seta || {}, own = all[kind] || {}, D = SETA_PADRAO[kind] || SETA_PADRAO.A, o = {};
  const old = { ...all };
  if (all.cores && all.cores[kind]) old.cor = all.cores[kind];
  if (all.larguras && all.larguras[kind] != null) old.largura = all.larguras[kind];
  for (const [a, b] of Object.entries(SETA_ANTIGO)) if (mira[a] != null && old[b] == null) old[b] = mira[a];
  for (const k of Object.keys(D)) {
    const v = own[k] != null ? own[k] : old[k];
    o[k] = k === 'cor' ? (v || D.cor) : k === 'origem' ? (v === 'bola' ? 'bola' : 'atleta') : numOr(v, D[k]);
  }
  o.curva = Math.max(0.1, o.curva); o.tempo = Math.max(0.05, o.tempo); o.tremorSome = Math.max(0.01, o.tremorSome);
  return o;
}
// 5.0: valores do "segurar e mirar" editáveis (src/data/tilt.js, controle; editor de golpes)
// (agora no editor da Partida: partida5 controle.mira; o tilt.js antigo fica de reserva)
const CTL = () => ((V5.controle || {}).mira) || TILT.data.controle || {};
const kindOk = k => (SETA_PADRAO[k] ? k : 'A');
export function tiltArrowCfg(kind = 'A') { return setaCfgFrom(CTL(), kindOk(kind)); }
// giro da seta (rad/s), por seta
export function tiltTurnSpeed(kind = 'A') { return (+tiltArrowCfg(kind).giro || 360) * Math.PI / 180; }
Object.defineProperties(TILT, {
  color: { get: () => Object.fromEntries(SETA_KINDS.map(k => [k, tiltArrowCfg(k).cor])) },      // seta e área: □ · ○ · especial
  arrowW: { get: () => Object.fromEntries(SETA_KINDS.map(k => [k, tiltArrowCfg(k).largura])) }, // largura do corpo da seta
  turnSpeed: { get: () => tiltTurnSpeed('A') },
  growTime: { get: () => tiltArrowCfg('A').tempo },
  maxPause: { get: () => +(CTL().pausaMax ?? 3) },                 // s de pausa até sair sozinha
  holdMove: { get: () => +(CTL().andarSegurando ?? 0.75) },       // velocidade segurando o botão (×)
  // 5.2: câmera lenta da mira — velocidade de tudo (bola, atletas, animações, público, seres da praia e cenário)
  // enquanto o jogador mira (× normal; 0 = tudo parado). A seta e a câmera continuam na velocidade normal.
  slowMo: { get: () => Math.max(0, Math.min(1, +(CTL().cameraLenta ?? 0.2))) },
  reach: { get: () => +CTL().alcance || 0 },                       // alcance da hitbox de X / B (m; 0 = o do golpe)
});
// 5.0: a seta estica durante a pausa: começa em inicio × a distância da bola e chega a fim × em tempo s,
// acelerando (progresso = (t / tempo) ^ curva; 2 = quadrática). A área onde a bola cai cresce junto, de
// areaInicio a areaFim. Enquanto cresce, a câmera treme até tremorMax. Tudo por seta (kind A / B / S).
export function tiltStretchCfg(kind = 'A') {
  const c = tiltArrowCfg(kind);
  return { ini: c.inicio, fim: c.fim, curva: c.curva, tempo: c.tempo, aIni: c.areaInicio, aFim: c.areaFim, tremor: c.tremorMax, some: c.tremorSome };
}
// esticada da seta depois de t s mirando: { len (× distância), area (× raio), over (0..1 acima de 100%), p (0..1) }
export function tiltStretch(t, kind = 'A') {
  const c = tiltStretchCfg(kind);
  const k = Math.min(1, Math.max(0, t / c.tempo)) ** c.curva;
  return stretchOf(c, k);
}
// a mesma esticada pelo comprimento (× distância) que se quer — a CPU escolhe quanto "esperar" assim
export function tiltStretchFor(want, kind = 'A') {
  const c = tiltStretchCfg(kind), span = c.fim - c.ini;
  const k = span ? Math.min(1, Math.max(0, (want - c.ini) / span)) : 0;
  return stretchOf(c, k);
}
function stretchOf(c, k) {
  const len = c.ini + (c.fim - c.ini) * k;
  const over = c.fim > 1 ? Math.min(1, Math.max(0, (len - 1) / (c.fim - 1))) : 0;
  return { len, area: c.aIni + (c.aFim - c.aIni) * k, over, p: k };
}
export const TILT_KEYS = ['A', 'B'];

// a bola de um toque: { kind: 'A' | 'B' | 'SA' | 'SB', air }
export function tiltBall(kind, air) {
  const d = TILT.data;
  return (air ? d.air : d.ground)[kind] || d.ground.A;
}
// os dados do especial no Modo Tilt (null = sem dados: usa os do modo normal)
export function tiltSpecial(id) {
  const d = TILT.data.specialDefs;
  return (d && d[id]) || null;
}
// nome do golpe do toque (1–3), no chão / no ar, por botão
export function tiltName(touchNo, air, key) {
  const n = (TILT.data.names || {})[Math.min(3, Math.max(1, touchNo))]; // 5.0: sem tabela (o nome vem da parte da hitbox)
  return n && n[air ? 'air' : 'ground'] && n[air ? 'air' : 'ground'][key];
}
// centro e raio da área para onde a seta aponta (do atleta, na direção angle)
export function tiltAimAt(pl, dist, radius, angle) {
  return { x: pl.x + Math.cos(angle) * dist, z: pl.z + Math.sin(angle) * dist, r: radius };
}
// ponto de queda sorteado dentro da área; a Precisão do atleta (miss 0..1) encolhe o círculo
export function tiltPoint(a, miss = 0.5, rnd = Math.random, away = 1) {
  const r = a.r * Math.sqrt(rnd()) * (0.4 + 0.6 * miss), t = rnd() * Math.PI * 2;
  let x = a.x + Math.cos(t) * r;
  if (Math.abs(x) < 0.3) x = 0.3 * Math.sign(x || away); // nunca em cima da rede
  return { x, z: a.z + Math.sin(t) * r };
}
