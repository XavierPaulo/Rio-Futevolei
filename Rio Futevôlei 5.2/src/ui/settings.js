// Preferências do jogador, guardadas no navegador (sem garantia: pode vir vazio).
//   p1 / p2  — dispositivo de cada jogador: 'ps' | 'xbox' (controle) ou 'keyboard' (teclado)
//   assists  — ajudas visuais (L2): brilho da nota da ação, arco da trajetória e alvo no chão
//   legend   — legenda dos golpes possíveis no toque atual
//   art      — estilo artístico: 'colagem' (5.0: recortes de revista, padrão) | 'pincel' (brush pen) | 'cartoon' (4.0: sem o papel e caneta)
//   view     — ângulo da câmera: id de uma câmera de src/data/cameras.js ('lateral'; a 'fundo' — por trás — saiu)
//   camera   — movimento da câmera: 'follow' (acompanha a bola de leve) | 'fixed'
//   hitbox   — mostra a área de contato enquanto o golpe está ativo
//   fundoPausa — 5.2: força do filtro creme da pausa técnica no guarda-sol, 0 a 10 (0% a 100%); null = o padrão de
//              src/data/partida5.js → pausaTecnica.filtro.opacidade (Configurações → Visual e câmera)
// 5.2: os padrões (sem nada guardado) vêm de src/data/padroes.js (editor de Padrões); ?padroes = só os padrões, sem gravar
import { V5 } from '../v5.js';
import CAMERAS from '../data/cameras.js';
import { EVENTO, EV } from '../evento.js';
import { MOBILE } from '../touch.js';
import MUSICA from '../data/musica.js'; // 5.2: padrão dos masters de áudio (editor de sons → Volume geral → Padrão do jogador)
import PADROES from '../data/padroes.js'; // 5.2: valores padrão das opções (editor de Padrões)
// 5.0 Modo Evento: configurações guardadas à parte (as do jogo normal ficam intactas)
const KEY = EVENTO ? 'rio-futevolei.settings.evento' : 'rio-futevolei.settings';
export const DEVICES = ['ps', 'xbox', 'keyboard'];
export const EXH_POINTS = [6, 9, 12, 15, 18, 21];
export const EXH_PAUSAS = [3, 6, 9, 12, 15, 18]; // 5.2: pausa técnica da Exibição a cada quantos pontos somados (Mais opções)
export const ART_STYLES = ['pincel', 'cartoon', 'colagem'];
const ART_VERSION = 3; // 2: o Pincel virou o padrão · 3 (5.0): a Colagem virou o padrão
//   difficulty — nível da CPU (1–12), escolhido na tela de seleção
//   teamSize   — atletas por time: 1 (1 contra 1), 2 (duplas) ou 3 (trincas)
//   control1/2 — o que cada jogador controla: 'team' (o time inteiro, trocando de atleta)
//                ou 'own' (só o seu atleta; os outros do time ficam com a CPU)
// 5.0: só existe o modo de controle Padrão (o Clássico, de dois toques, foi removido; valor interno 'novo')
const CTRL_DEFAULT = 'novo';
const DEFAULTS = { p1: 'ps', p2: 'ps', assists: true, legend: true, art: 'colagem', view: 'lateral', camera: 'follow', hitbox: true, tossAuto: false, artVersion: ART_VERSION, difficulty: 5,
  teamSize: 2, control1: 'team', control2: 'team',
  // nível de cada atleta da CPU, por vaga (1º, 2º, 3º), lembrado entre partidas:
  //   oppLevels = adversários · mateLevels = parceiros da CPU no time de um jogador
  oppLevels: [5, 5, 5], mateLevels: [8, 8, 8],
  // 4.0 Modo Exibição: pontos da partida, clima (src/condition.js, WEATHER_PRESETS) e consumíveis liberados nas pausas
  // 5.0 (menus enxutos): cpuLevel = nível único da CPU (tela Partida); cpuPerAthlete = um nível por atleta
  // (ajustado na seleção, como antes); exhToss = sorteio da Exibição: 'auto' (padrão) | 'completo' (cara ou coroa)
  cpuLevel: 5, cpuPerAthlete: false, exhToss: 'auto',
  // 5.0: modo de controle de cada jogador: sempre 'novo' (na tela: "Padrão"; LB / RB especiais, LT / RT trocam,
  // Select formação)
  ctrlModes: { 1: CTRL_DEFAULT, 2: CTRL_DEFAULT, 3: CTRL_DEFAULT, 4: CTRL_DEFAULT }, ctrlDefault: CTRL_DEFAULT,
  // 5.0 Multiplayer: lado escolhido por cada jogador na tela "Escolham o lado" ({ 1: 0 | 1 | -1 }; -1 = não quero jogar agora)
  sideChoice: {},
  // 5.2: audio = os 3 masters do jogador (Configurações → Áudio), de 0 a 10 (0% a 100%)
  audio: Object.fromEntries(['ambiente', 'musica', 'efeitos'].map(k => [k, Math.max(0, Math.min(10, Math.round((((MUSICA.masters || {})[k]) ?? 1) * 10)))])),
  fundoPausa: null,
  exhPausa: null, // 5.2: pontos somados entre as pausas técnicas da Exibição; null = o do editor da Partida (pausaTecnica.trocaLado)
  exhPoints: 12, exhWeather: 'normal', exhArena: 'copacabana', exhItems: ['mate', 'suco', 'brownie', 'sanduiche', 'protetor', 'anestesico', 'tonico'] };

// 5.2: os padrões do editor de Padrões (src/data/padroes.js) por cima dos de cima; valor inválido ou ausente fica o de cima
function aplicaPadroes(d, P, celular) {
  if (!P || P.ligado === false) return false;
  const lvOk = v => Number.isInteger(v) && v >= 1 && v <= 12, dez = v => Number.isInteger(v) && v >= 0 && v <= 10;
  const bool = v => typeof v === 'boolean', str = v => typeof v === 'string' && v.length > 0;
  const regras = {
    p1: v => DEVICES.includes(v), p2: v => DEVICES.includes(v),
    camera: v => v === 'follow' || v === 'fixed', art: v => ART_STYLES.includes(v), fundoPausa: dez,
    assists: bool, legend: bool, hitbox: bool, tossAuto: bool, cpuDebug: bool,
    exhPoints: v => EXH_POINTS.includes(v), exhPausa: v => EXH_PAUSAS.includes(v), exhArena: str, exhWeather: str, teamSize: v => [1, 2, 3].includes(v),
    control1: v => v === 'team' || v === 'own', cpuLevel: lvOk, cpuPerAthlete: bool, exhToss: v => v === 'auto' || v === 'completo',
    exhItems: v => Array.isArray(v) && v.every(x => typeof x === 'string'),
  };
  const usa = o => { for (const [k, v] of Object.entries(o || {})) if (regras[k] && regras[k](v)) d[k] = Array.isArray(v) ? [...v] : v; };
  usa(P.controles); usa(P.visual); usa(P.ajudas); usa(P.exibicao);
  if (P.audio && typeof P.audio === 'object') for (const k of ['ambiente', 'musica', 'efeitos']) if (dez(P.audio[k])) d.audio = { ...d.audio, [k]: P.audio[k] };
  if (celular) usa(P.celular);
  return true;
}
// 5.0 Celular: padrão da Exibição no celular — controlar só o meu atleta e clima aleatório (Mais opções)
// (5.2: com o editor de Padrões ligado, o do celular vem de padroes.js → celular)
if (!aplicaPadroes(DEFAULTS, PADROES, MOBILE) && MOBILE) Object.assign(DEFAULTS, { control1: 'own', exhWeather: 'aleatorio' });
// 5.2: jogo aberto com ?padroes (botão do editor de Padrões): só os padrões, sem ler nem gravar as configurações guardadas
const SO_PADROES = (() => { try { return new URLSearchParams(location.search).has('padroes'); } catch { return false; } })();
export const settings = { ...DEFAULTS };

if (!SO_PADROES) try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (DEVICES.includes(saved.pad)) settings.p1 = saved.pad; // formato antigo
  if (DEVICES.includes(saved.p1)) settings.p1 = saved.p1;
  if (DEVICES.includes(saved.p2)) settings.p2 = saved.p2;
  for (const k of ['assists', 'legend', 'hitbox', 'devChosen', 'cpuDebug', 'tossAuto']) if (typeof saved[k] === 'boolean') settings[k] = saved[k];
  if (saved.lastSpecials && typeof saved.lastSpecials === 'object') settings.lastSpecials = saved.lastSpecials; // 5.0: últimos especiais de cada atleta
  // escolha de estilo salva antes da versão atual não vale mais: o padrão novo é a Colagem
  if (ART_STYLES.includes(saved.art) && saved.artVersion === ART_VERSION) settings.art = saved.art;
  if (saved.camera === 'follow' || saved.camera === 'fixed') settings.camera = saved.camera;
  if (typeof saved.view === 'string' && CAMERAS[saved.view]) settings.view = saved.view; // câmera que não existe mais (ex.: a por trás): lateral
  if ([1, 2, 3].includes(saved.teamSize)) settings.teamSize = saved.teamSize;
  const lvOk = v => Number.isInteger(v) && v >= 1 && v <= 12;
  // antes da escolha por atleta havia um nível só (difficulty): vira o padrão dos adversários
  if (lvOk(saved.difficulty)) settings.oppLevels = [saved.difficulty, saved.difficulty, saved.difficulty];
  for (const k of ['oppLevels', 'mateLevels']) {
    if (Array.isArray(saved[k]) && saved[k].length === 3 && saved[k].every(lvOk)) settings[k] = [...saved[k]];
  }
  for (const k of ['control1', 'control2']) if (saved[k] === 'team' || saved[k] === 'own') settings[k] = saved[k];
  if (Number.isInteger(saved.difficulty) && saved.difficulty >= 1 && saved.difficulty <= 12) settings.difficulty = saved.difficulty;
  if (EXH_POINTS.includes(saved.exhPoints)) settings.exhPoints = saved.exhPoints;
  if (EXH_PAUSAS.includes(saved.exhPausa)) settings.exhPausa = saved.exhPausa; // 5.2
  if (typeof saved.exhWeather === 'string') settings.exhWeather = saved.exhWeather;
  if (typeof saved.exhArena === 'string') settings.exhArena = saved.exhArena;
  if (lvOk(saved.cpuLevel)) settings.cpuLevel = saved.cpuLevel;
  // 5.0: o modo de controle salvo (inclusive o antigo Clássico) não vale mais: todos jogam no Padrão
  if (typeof saved.cpuPerAthlete === 'boolean') settings.cpuPerAthlete = saved.cpuPerAthlete;
  if (saved.exhToss === 'auto' || saved.exhToss === 'completo') settings.exhToss = saved.exhToss;
  if (saved.sideChoice && typeof saved.sideChoice === 'object') for (const n of [1, 2, 3, 4]) if ([-1, 0, 1].includes(saved.sideChoice[n])) settings.sideChoice = { ...settings.sideChoice, [n]: saved.sideChoice[n] };
  if (saved.audio && typeof saved.audio === 'object') for (const k of ['ambiente', 'musica', 'efeitos']) if (Number.isInteger(saved.audio[k]) && saved.audio[k] >= 0 && saved.audio[k] <= 10) settings.audio = { ...settings.audio, [k]: saved.audio[k] };
  if (Number.isInteger(saved.fundoPausa) && saved.fundoPausa >= 0 && saved.fundoPausa <= 10) settings.fundoPausa = saved.fundoPausa;
  if (Array.isArray(saved.exhItems)) settings.exhItems = saved.exhItems.filter(x => typeof x === 'string');
} catch { /* armazenamento indisponível: fica o padrão */ }
// 5.0 Modo Evento: só a Colagem e sempre 2 contra 2
// e, a cada abertura ou atualização da página (sem lembrar a escolha anterior): só o CT do evento (EV.arena; padrão
// a Urca 2, a Urca vista do mar com o Cassino), clima Aleatório e Controle "Só o meu atleta" (Mais opções)
if (EVENTO) { settings.art = 'colagem'; settings.teamSize = 2; settings.exhArena = EV.arena || 'urca2'; settings.exhWeather = 'aleatorio'; settings.control1 = 'own'; }

// 5.2: força do filtro creme da pausa técnica no guarda-sol: a do jogador (0–10) ou a de fábrica (partida5.js)
export function fundoPausaNivel() {
  if (Number.isInteger(settings.fundoPausa)) return settings.fundoPausa;
  return Math.max(0, Math.min(10, Math.round((+(((V5.pausaTecnica || {}).filtro || {}).opacidade ?? 0.3)) * 10)));
}
// 5.2: pausa técnica (com a troca de lado) da Exibição a cada N pontos somados: a do jogador ou a do editor da Partida
export function exhPausaPontos() {
  return settings.exhPausa || Math.max(1, Math.round(+((V5.pausaTecnica || {}).trocaLado) || 6));
}
export function saveSettings() {
  if (SO_PADROES) return; // 5.2: teste dos padrões não mexe nas configurações guardadas
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignora */ }
}
