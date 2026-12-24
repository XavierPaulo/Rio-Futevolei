import { COURT, P, CPU, SPECIAL, POINTS_TO_WIN, SIDE_SWAP_EVERY, BALL_R } from './config.js';
import { Ball } from './ball.js';
import { Player } from './player.js';
import { MOVES, pickMove, tune, MISS_DEFAULT } from './moves.js';
import { gradeHit, GRADE_METER, GRADE_FLOW, timingMiss } from './grade.js';
import { cpuParams, DEFAULT_LEVEL } from './difficulty.js';
import { formationSpot, steer, nearest, cpuPlan, cpuUpdate } from './ai.js';
const smoothstep = t => t * t * (3 - 2 * t);
import HITBOX from './data/hitbox.js';
import MUSICA from './data/musica.js'; // 5.0: apito de início (efeitos.apitoInicio.esperaSaque)
import { TILT, TILT_KEYS, tiltBall, tiltName, tiltAimAt, tiltPoint, tiltSpecial, tiltStretch, tiltStretchFor, tiltArrowCfg, tiltTurnSpeed, hitboxMaster, alturaVar, alturaRef } from './tilt.js';
import { specialsFor } from './v5.js';
import { V5, SLOTS, slotOfKey, costOf, levelFx, typeOfSpecial, normalizeSpecials, zoneBand, zoneBands, zoneAt, zoneMove, specialBand, formations, formationHelp, heightOf } from './v5.js';
import { freshCondition, refreshMods, tickBuffs, consume, MATCH_DRAIN, WEATHER_FX, CONSUMABLES } from './condition.js';

const rand = (a, b) => a + Math.random() * (b - a);
const IDLE = { x: 0, z: 0, pressed: () => false, released: () => false, down: () => false };

// 3.0: especiais decisivos — saem mais rápidos (×) e sempre enganosos (a CPU lê pior)
const SPECIAL_BOOST = { speed: 1.3 };
// 5.0: quanto a barra de especial enche (src/data/partida5.js → barra; sem o campo, o valor de src/config.js)
const barraGanho = (k, d) => { const v = (V5.barra || {})[k]; return v === undefined || v === null || v === '' || !isFinite(+v) ? d : Math.max(0, +v); };

// Nível padrão da CPU que joga ao lado de um humano (parceiro de time), quando não escolhido.
export const TEAMMATE_LEVEL = 8;

// Regras, fluxo da partida e troca de controle.
// Times de 1, 2 ou 3 atletas (o tamanho vem das listas de atletas). Modos:
//   solo   — jogador 1 no time 0 contra a CPU
//   versus — jogador 1 no time 0 e jogador 2 no time 1
//   coop   — jogadores 1 e 2 no time 0, cada um com um atleta fixo (no 3x3, o 3º fica com a CPU)
//   demo   — CPU contra CPU (tela de título / testes)
// control: { 1: 'team' | 'own', 2: ... } — o que cada jogador controla no solo e no versus:
//   'team' = o time inteiro, um atleta por vez (troca automática para quem vai receber)
//   'own'  = só o 1º atleta escolhido; os outros do time são da CPU
// tilt: Modo Tilt (src/tilt.js) — □ bola rápida e longa, ○ bola alta e precisa, em qualquer toque;
//   segurando o botão a hitbox aparece; a bola entrando nela pausa o jogo para mirar em 360°
// Cada time tem pilot = 'switch' (um jogador trocando entre os atletas) ou 'fixed' (fixed:
// { índice do atleta: número do jogador }; os atletas sem jogador são da CPU).
export class Match {
  // level: nível padrão da CPU adversária (1–12), ver src/difficulty.js
  // levels: nível de cada atleta da CPU, escolhido na seleção: { 0: [nível por atleta], 1: [...] }
  //   (atleta sem nível: adversário = level, parceiro de humano = TEAMMATE_LEVEL)
  // params: parâmetros da CPU prontos para todos (usado na calibração da dificuldade)
  // tiltSpecials: especiais escolhidos na seleção do Modo Tilt { time: [{ attack, defense }] }
  // 4.0: pointsToWin = pontos da partida · weather = climas (['chuva', 'vento', 'sol'], src/condition.js)
  //   drain = fome e sede sobem a cada ponto (Exibição / História) · timeouts = pausas com consumível
  //   por time humano · consumables = consumíveis liberados nas pausas · practice = treino sem placar
  //   (tutorial: a CPU sempre saca) · conds = condições iniciais { time: [cond por atleta] }
  constructor(rosters, { mode = 'solo', level = DEFAULT_LEVEL, params = null, control = {}, levels = {}, tilt = false, tiltSpecials = {},
    pointsToWin = POINTS_TO_WIN, weather = [], drain = false, timeouts = 0, consumables = [], practice = false, conds = {}, condScale = 1, gearBuffs = {},
    sets = null, swaps = null, tempos = 0, camp = null, sides = null, ctrl = {}, cpuSpecials = false } = {}) {
    this.mode = mode;
    this.ctrl = ctrl || {}; // 5.0: modo de controle de cada jogador (só existe o modo Padrão: { 1: 'novo', … })
    this.tilt = !!tilt; // 5.0: a partida de fundo dos menus (demo) também usa as regras da 5.0
    // 5.0 (2026-12-13): os especiais da CPU continuam sendo usados, mas só aparecem no placar no Modo História
    // nível Difícil (cpuSpecials) e na partida de fundo dos menus (demo), como antes (src/hud.js)
    this.cpuSpecials = !!cpuSpecials || mode === 'demo';
    this.tiltPause = null; // Modo Tilt: { pl, n, key, mv, touchNo, angle, t } enquanto o jogo está parado para mirar
    this.glide = null; // 5.0: atleta deslizando até a bola antes do toque (aproximacao)
    this.cpuParams = params || cpuParams(level);
    this.demo = mode === 'demo';
    // 5.0: sets (Modo Campeonato: set único de 18 ou melhor de 3 — 18, 18 e 15) e troca de lado de cada set
    this.setPoints = sets && sets.length ? sets.map(Number) : [pointsToWin];
    // 5.2: fora do Campeonato, a troca de lado vem do editor da Partida → Pausa técnica (pausaTecnica.trocaLado)
    const swapBase = Math.max(1, Math.round(+((V5.pausaTecnica || {}).trocaLado) || SIDE_SWAP_EVERY));
    this.setSwaps = this.setPoints.map((_, i) => +((swaps || [])[i] || swapBase));
    this.setNo = 0; this.setsWon = [0, 0]; this.setHistory = [];
    this.pointsToWin = this.setPoints[0];
    this.swapEvery = this.setSwaps[0];
    this.tempos = [tempos, tempos]; // 5.0: tempos técnicos oficiais de cada dupla na partida
    this.camp = camp;               // 5.0: dados da partida do Modo Campeonato (fase, rodada…)
    this.toss = null;               // 5.0: resultado do cara ou coroa { winner, loser }
    this.weather = this.demo ? [] : [...weather];
    this.drain = !!drain && !this.demo;
    this.consumables = [...consumables];
    this.practice = !!practice;
    this.size = rosters[0].length;
    // 5.0: sides = { 0: [jogadores], 1: [...] } — até 4 jogadores (Exibição / Campeonato); com 2 ou mais no
    // mesmo time, cada um fica com um atleta (os que sobram são da CPU)
    // 5.2: jogador sem valor próprio em control (J3/J4) segue o do J1 — nunca cai sozinho em "a dupla toda"
    const ctl = n => control[n] || control[1];
    const pilotFor = i => {
      if (sides) {
        const ns = sides[i] || [];
        if (!ns.length) return { human: false, pilot: 'switch', fixed: {} };
        if (ns.length > 1) return { human: true, pilot: 'fixed', fixed: Object.fromEntries(ns.slice(0, this.size).map((n, k) => [k, n])) };
        const n = ns[0];
        if (ctl(n) === 'own' && this.size > 1) return { human: true, pilot: 'fixed', fixed: { 0: n } };
        return { human: true, pilot: 'switch', fixed: {}, pilots: [n] };
      }
      const n = mode === 'versus' ? i + 1 : (mode === 'solo' || mode === 'coop') && i === 0 ? 1 : 0;
      if (!n) return { human: false, pilot: 'switch', fixed: {} };
      if (mode === 'coop') return { human: true, pilot: 'fixed', fixed: this.size === 1 ? { 0: 1 } : { 0: 1, 1: 2 } };
      if (ctl(n) === 'own' && this.size > 1) return { human: true, pilot: 'fixed', fixed: { 0: n } };
      return { human: true, pilot: 'switch', fixed: {}, pilots: [n] };
    };
    this.teams = [0, 1].map(i => ({
      id: i, side: i === 0 ? -1 : 1, score: 0, meter: 0, touches: 0, timeouts: 0,
      netIdx: 0, serverIdx: 0, ...pilotFor(i),
      name: rosters[i].length === 1 ? rosters[i][0].name
        : rosters[i].slice(0, -1).map(c => c.name).join(', ') + ' & ' + rosters[i][rosters[i].length - 1].name,
    }));
    this.players = [];
    rosters.forEach((r, ti) => r.forEach((c, pi) => this.players.push(new Player(c, ti, pi, this.teams[ti].side))));
    // ai = atleta jogado pela CPU (adversário ou parceiro de um humano no controle 'own'/coop)
    for (const pl of this.players) {
      const t = this.teams[pl.team];
      pl.ai = !t.human || (t.pilot === 'fixed' && !t.fixed[pl.idx]);
      if (!pl.ai) continue;
      // cada atleta da CPU joga no seu próprio nível
      const lv = (levels[pl.team] && levels[pl.team][pl.idx]) || (t.human ? TEAMMATE_LEVEL : level);
      pl.level = lv;
      pl.params = params || cpuParams(lv);
    }
    // 4.0: condições (fome, sede, forma, marcas) e efeitos temporários de cada atleta; pausas por time
    for (const pl of this.players) {
      pl.cond = freshCondition(conds[pl.team] && conds[pl.team][pl.idx]);
      // equipamentos (Modo História: meias de neoprene) valem a partida toda
      pl.buffs = ((gearBuffs[pl.team] && gearBuffs[pl.team][pl.idx]) || []).map(b => ({ ...b, t: Infinity }));
      pl.condScale = condScale; // Modo História: o quanto as condições pesam (dificuldade)
      refreshMods(pl);
    }
    for (const t of this.teams) t.timeouts = t.human && this.consumables.length ? timeouts : 0;
    // times com algum atleta da CPU (a CPU planeja a jogada deles)
    this.cpuTeams = [0, 1].filter(i => this.teamPlayers(i).some(p => p.ai));
    // Modo Tilt: o especial de ataque e o de defesa de cada atleta (escolhidos na seleção; sem
    // escolha, o próprio especial do atleta quando está na lista, senão o 1º da lista)
    // 5.0: 4 especiais por atleta { a1, a2, d1, d2 } (src/v5.js); null = sem especial naquele botão
    if (this.tilt) {
      for (const pl of this.players) {
        const pick = (tiltSpecials[pl.team] && tiltSpecials[pl.team][pl.idx]) || {};
        // 5.0 (2026-12-10): só 2 especiais por atleta, CPU também — um de ataque e um de defesa; o nível
        // (50% / 100%) vem da barra. O jogador escolhe na linha de 50%; a CPU fica com o de 100% (o do próprio atleta)
        const o = !!this.ownerOf(pl), one = (x, y) => (o ? (pick[x] !== undefined ? pick[x] : pick[y]) : (pick[y] !== undefined ? pick[y] : pick[x]));
        const sp = normalizeSpecials({ ...pick, a1: undefined, d1: undefined, a2: one('a1', 'a2'), d2: one('d1', 'd2') }, pl.char.special);
        sp.a1 = sp.a2; sp.d1 = sp.d2;
        pl.tiltSp = sp;
        pl.spPool = pick._pool || null; // 5.0: Modo História — só os especiais aprendidos
      }
    }
    for (const t of this.teams) { t.formIdx = 0; t.formNet = { 0: t.netIdx }; } // 5.0: formação da dupla (Select troca; src/data/partida5.js)
    // formNet = quem ficou na posição "rede" (1ª posição) da última vez em cada formação: ao voltar, inverte
    this.coverRoll = [1, 1]; // 5.0: sorteio do socorro do parceiro, refeito a cada trajetória nova da bola
    this.touchedBy = []; // quem já tocou na posse atual (para o passe ir para quem ainda não tocou)
    this.passTo = null;  // para quem foi o último passe
    this.ball = new Ball();
    this.state = 'intro';
    this.timer = 0;
    this.events = [];
    this.timeScale = 1;
    this.slowT = 0;
    this.control = [0, 0]; // atleta controlado em cada dupla "switch"
    this.servingTeam = 0;
    this.server = null;
    this.pendingServe = null;
    this.lastToucher = null;
    this.lastTeam = null;
    this.cpu = { plans: [null, null] };
    this.winner = null;
  }

  teamPlayers(t) { return this.players.filter(p => p.team === t); }
  // Para quem este atleta passa a bola: no 1x1, para ele mesmo; na dupla, para o parceiro;
  // na trinca, para quem ainda não tocou nesta posse, de preferência o mais perto da rede.
  partnerOf(pl) {
    const mates = this.teamPlayers(pl.team).filter(p => p !== pl);
    if (!mates.length) return pl;
    if (mates.length === 1) return mates[0];
    const touched = this.lastTeam === pl.team ? this.touchedBy : [];
    let pool = mates.filter(p => !touched.includes(p));
    if (!pool.length) pool = mates;
    return pool.reduce((a, b) => (Math.abs(a.x) <= Math.abs(b.x) ? a : b));
  }
  // quem deve receber a bola depois do toque deste atleta (o passe escolhido no toque)
  receiverAfter(pl) { return this.passTo && this.passTo.team === pl.team ? this.passTo : this.partnerOf(pl); }
  controlledOf(ti) { return this.teamPlayers(ti)[this.control[ti]]; }
  // parâmetros (nível) do atleta da CPU; para um atleta humano, os padrões da CPU adversária
  paramsOf(pl) { return (pl && pl.params) || this.cpuParams; }

  // Qual jogador (1 ou 2) pilota este atleta agora; null = CPU (ou parceiro sem controle).
  pilotOf(pl) {
    const t = this.teams[pl.team];
    if (!t.human) return null;
    if (t.pilot === 'fixed') return t.fixed[pl.idx] || null;
    if (this.controlledOf(pl.team) !== pl) return null;
    return t.pilots[0];
  }
  // 5.0: o jogador dono do atleta (mesmo quando outro atleta da dupla está sendo controlado) e o modo de controle dele
  ownerOf(pl) {
    const t = this.teams[pl.team];
    if (!t.human || pl.ai) return null;
    return (t.pilot === 'fixed' ? t.fixed[pl.idx] : t.pilots && t.pilots[0]) || null;
  }
  // 5.0: todo jogador humano joga no modo de controle Padrão (o antigo modo de dois toques foi removido)
  // 5.0 (2026-12-10): vale para todos os atletas, CPU também — cada um tem só 2 especiais (ataque e defesa)
  isNovo() { return true; }
  // 5.0 modo Padrão: LT (ataque) / RT (defesa) — o próximo especial do tipo (lista do editor; na história, só os aprendidos)
  cycleSpecial(pl, t) {
    const tipo = t === 'a' ? 'ataque' : 'defesa';
    const pool = (pl.spPool && pl.spPool[tipo]) || specialsFor(t + '1');
    const cur = pl.tiltSp[t + '1'] || pl.tiltSp[t + '2'];
    if (pool.length < 2) { this.emit('callout', { text: pool.length ? `SÓ UM ESPECIAL DE ${tipo.toUpperCase()}` : `NENHUM ESPECIAL DE ${tipo.toUpperCase()}`, small: true, team: pl.team }); return; }
    const next = pool[(pool.indexOf(cur) + 1) % pool.length];
    pl.tiltSp[t + '1'] = pl.tiltSp[t + '2'] = next;
    this.emit('spSwap', { player: pl, kind: t, from: cur, to: next });
  }
  // 5.0 modo Novo: o especial que o LB / RB solta agora (barra cheia = 100%; de 50% a 99% = 50%)
  novoSlot(pl, key) {
    const t = key === 'L' ? 'a' : 'd';
    return pl.meter >= costOf(t + '2') ? t + '2' : t + '1';
  }
  // Jogadores pilotados agora, com o número do jogador.
  piloted() {
    return this.players.map(pl => ({ pl, n: this.pilotOf(pl) })).filter(x => x.n);
  }
  // Números dos jogadores de uma dupla (para a formação e o botão R).
  teamPilots(ti) {
    const t = this.teams[ti];
    if (!t.human) return [];
    if (t.pilot === 'fixed') return Object.values(t.fixed);
    return t.pilots;
  }
  teamBySide(s) { return this.teams[0].side === s ? 0 : 1; }
  touchNoFor(pl) { return this.lastTeam === pl.team ? this.teams[pl.team].touches + 1 : 1; }
  netLimit() { const v = +((V5.rede || {}).limiteBola ?? 0.1); return Math.max(0, Math.min(0.5, isFinite(v) ? v : 0.1)); }
  // 5.0: atleta que acabou de tocar e não pode tocar de novo (dupla / trinca) — até o parceiro tocar ou a bola
  // passar a rede
  spent(pl) {
    const b = this.ball;
    return this.size > 1 && b.live && this.lastToucher === pl && this.lastTeam === pl.team && b.pos.x * pl.side > 0;
  }
  // 5.0: quem do time vai receber a bola agora (null = a bola não vem para este lado)
  receiverOf(ti) {
    const t = this.teams[ti];
    if (!this.ball.live) return null;
    const incoming = this.ball.contactPoint(1.2, t.side);
    if (!incoming) return null;
    const tps = this.teamPlayers(ti);
    if (t.human && t.pilot === 'switch') return this.controlledOf(ti);
    if (this.lastTeam === ti && this.lastToucher) { const r = this.receiverAfter(this.lastToucher); return r && r !== this.lastToucher ? r : null; }
    const plan = this.cpu.plans[ti];
    return (plan && plan.receiver) || this.coverOf(ti, incoming);
  }
  // 5.0: de quem é a bola que vem do adversário e chega em pt. Na dupla, a formação diz como a quadra se divide
  // (src/data/partida5.js formacoes[].divisao): "lados" = cada um cobre o seu lado (mar / orla), "frenteFundo" = um
  // cobre a frente e o outro o fundo, "proximo" (ou sem divisão) = quem está mais perto, como antes. O parceiro ainda
  // se mete para salvar a bola da área do outro (formacaoSocorro: chance, quando está bem mais perto ou o dono caiu).
  coverOf(ti, pt) {
    const tps = this.teamPlayers(ti);
    const near = nearest(tps, pt);
    if (this.size !== 2 || tps.length !== 2) return near;
    const t = this.teams[ti], list = formations(), f = list[(t.formIdx || 0) % list.length] || {};
    const div = f.divisao, r = f.rede || {}, b = f.fundo || {};
    let netSide;
    if (div === 'lados' && +r.z !== +b.z) netSide = (pt.z - (+r.z + +b.z) / 2) * (+r.z - +b.z) >= 0;
    else if (div === 'frenteFundo' && +r.x !== +b.x) netSide = (Math.abs(pt.x) - (+r.x + +b.x) / 2) * (+r.x - +b.x) >= 0;
    else return near;
    const netPl = tps.find(p => p.idx === t.netIdx) || tps[0], other = tps.find(p => p !== netPl);
    const owner = netSide ? netPl : other, helper = owner === netPl ? other : netPl;
    if (owner.state === 'down') return helper;
    const H = formationHelp();
    const d = p => Math.hypot(p.x - pt.x, p.z - pt.z);
    if (d(owner) - d(helper) >= H.vantagem && (this.coverRoll[ti] ?? 1) < H.chance) return helper;
    return owner;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }

  // first = dupla que saca primeiro (cara ou coroa) · treino: a CPU (time 1) saca
  // side0 = lado do time 0 escolhido no cara ou coroa (-1 / 1; null = como está)
  begin(first = 0, side0 = null) {
    this.setSide0(side0); this.resetRally(this.practice ? 1 : first);
    this.apitoInicio();
  }
  // 5.0: apito de início (src/data/musica.js → efeitos.apitoInicio), no começo da partida e de cada set:
  // o saque só fica liberado depois dele (não na partida de fundo nem no treino; apito desligado = sem espera)
  apitoInicio() {
    const ap = (MUSICA.efeitos || {}).apitoInicio;
    if (!this.demo && !this.practice && ap && ap.ligada !== false && ap.arquivo) {
      this.apitoEspera = Math.max(0, +ap.esperaSaque || 0);
      this.emit('apitoInicio');
    }
  }
  setSide0(side0) { if (side0 && this.teams[0].side !== side0) this.swapSides(); }
  // 5.0: próximo set (melhor de 3): placar zerado, quem saca vem do sorteio / da escolha
  nextSet(first = 0, side0 = null) {
    this.setNo++;
    this.setSide0(side0);
    this.pointsToWin = this.setPoints[this.setNo] ?? this.pointsToWin;
    this.swapEvery = this.setSwaps[this.setNo] ?? this.swapEvery;
    for (const t of this.teams) { t.score = 0; t.serverIdx = 0; }
    this.players.forEach(p => { p.mood = null; });
    this.emit('setStart', { setNo: this.setNo });
    this.resetRally(first);
    this.apitoInicio(); // 5.0: apito de início também no começo de cada set
  }
  // 5.0: tempo técnico oficial (1 por dupla na partida, no Campeonato)
  useTempo(ti) { if (!(this.tempos[ti] > 0)) return false; this.tempos[ti]--; this.emit('tempo', { team: ti }); return true; }

  resetRally(st) {
    this.servingTeam = st;
    this.state = 'serve';
    this.timer = 0;
    this.pendingServe = null;
    this.glide = null;
    this.tiltPause = null;
    this.lastToucher = null;
    this.lastTeam = null;
    this.touchedBy = [];
    this.passTo = null;
    this.teams.forEach(t => { t.touches = 0; });
    const team = this.teams[st];
    this.server = this.teamPlayers(st)[team.serverIdx % this.size];
    for (const pl of this.players) {
      if (pl === this.server) continue;
      const s = formationSpot(this, pl);
      pl.reset(s.x, s.z);
    }
    const serveZ = this.size === 1 ? 0 : [-1.2, 1.2, 0][this.server.idx];
    this.server.reset(team.side * 9.7, serveZ);
    if (team.human && team.pilot === 'switch') this.control[st] = this.server.idx;
    this.ball.hold(this.serveBallPos());
    this.cpu.plans = [null, null];
    this.emit('serve', { team: st });
  }

  serveBallPos() {
    const s = this.server;
    return { x: s.x - s.side * 0.55, y: 0.3, z: s.z + 0.1 };
  }

  aimFrom(dir, pl) {
    const dz = v => (Math.abs(v) < 0.3 ? 0 : v);
    return { f: dz(dir.x * -pl.side), l: dz(dir.z) };
  }

  ctxFor(pl, aim, touchNo) {
    const b = this.ball;
    return {
      p: { ...b.pos }, s: pl.side, partner: this.partnerOf(pl), aim: aim || { f: 0, l: 0 },
      inSpeed: Math.hypot(b.vel.x, b.vel.y, b.vel.z), err: pl.ai ? this.paramsOf(pl).aimErr : 0,
      touchNo, player: pl,
    };
  }

  // ports = { 1: porta do jogador 1, 2: porta do jogador 2 }
  step(dt, ports) {
    this.ports = ports || {};
    // 5.2: enquanto o jogador mira, a seta anda no tempo normal e a partida inteira (bola, atletas, CPU)
    // segue em câmera lenta (TILT.slowMo; 0 = parada, como era antes)
    if (this.tiltPause) {
      this.stepTiltPause(dt);
      if (!this.tiltPause) return; // soltou agora: o golpe já saiu
      dt *= this.aimSlow();
      if (!(dt > 0)) return;
    }
    this.clock = (this.clock || 0) + dt; // relógio da partida (dois toques do Modo Tilt)
    this.stepSeta(); // 5.0: a direção da seta segue o analógico (mira Padrão)
    // 5.2: o tempo dos consumíveis só corre com a bola em jogo: para no ponto e volta quando o saque sai
    if (this.state === 'rally') for (const pl of this.players) if (tickBuffs(pl, dt)) { refreshMods(pl); this.emit('buffEnd', { player: pl }); }
    if (this.slowT > 0) {
      this.slowT -= dt / Math.max(this.timeScale, 0.05);
      if (this.slowT <= 0) this.timeScale = 1;
    }
    if (this.state === 'serve') this.stepServe(dt);
    else if (this.state === 'rally') this.stepRally(dt);
    else if (this.state === 'point' || this.state === 'over' || this.state === 'setover') this.stepPoint(dt);
  }

  portOf(n) { return this.ports[n] || IDLE; }
  // 5.2: velocidade da partida e de todas as animações agora (1 = normal; mirando = câmera lenta da mira)
  aimSlow() { return this.tiltPause ? TILT.slowMo : 1; }
  // 5.2: a bola caiu (ou houve falta) durante a mira: a mira acaba sem golpe
  cancelTilt() {
    const tp = this.tiltPause;
    if (!tp) return;
    this.tiltPause = null;
    tp.pl.hold = null; tp.pl.telegraph = null;
    this.emit('tiltEnd', { player: tp.pl });
  }
  // 5.0 mira Padrão: a direção da seta de cada atleta pilotado copia o analógico (sem direção: fica a última)
  stepSeta() {
    for (const { pl, n } of this.piloted()) {
      const input = this.portOf(n);
      if (Math.hypot(input.x, input.z) > 0.3) pl.setaAng = Math.atan2(input.z, input.x);
      else if (pl.setaAng == null) pl.setaAng = Math.atan2(0, -pl.side);
    }
  }
  // 5.0: a seta deste atleta: a da mira Padrão (a oficial, a antiga Seta Oculta; o Modo Seta foi removido)
  setaOf(pl) { return 'oculta'; }
  // 5.0: em volta de onde a seta gira e de onde sai a distância do golpe (editor da Partida → Setas de
  // ataque → Origem da rotação): os pés do atleta (padrão) ou o chão embaixo da bola
  // (cada seta tem a sua: kind A ataque, B defesa, S especial)
  aimOrigin(pl, kind = 'A') {
    const b = this.ball && this.ball.pos;
    return tiltArrowCfg(kind).origem === 'bola' && b ? { x: b.x, z: b.z } : { x: pl.x, z: pl.z };
  }
  setaAngOf(pl) { return pl.setaAng != null ? pl.setaAng : Math.atan2(0, -pl.side); }

  // 5.0: Select troca a formação da dupla (qualquer jogador da dupla pode apertar).
  checkFormationKeys() {
    for (const t of this.teams) {
      if (this.teamPilots(t.id).some(n => this.portOf(n).pressed('sel'))) this.toggleFormation(t.id);
    }
  }

  // ---------------- saque ----------------
  stepServe(dt) {
    const sv = this.server;
    this.timer += dt;
    for (const pl of this.players) {
      if (pl === sv) continue;
      // holdServe (tutorial, lição sem bola): quem é controlado anda livre no seu lado da quadra
      const hn = this.holdServe && this.pilotOf(pl);
      if (hn) { const i = this.portOf(hn); pl.update(dt, { x: i.x, z: i.z }); if (pl.x * pl.side < 0.6) pl.x = pl.side * 0.6;
        // 5.2: lição de trocar especiais (na partida, a troca é com a bola em jogo: humanInput)
        if (this.tilt && i.pressed('L2')) this.cycleSpecial(pl, 'a');
        if (this.tilt && i.pressed('R2')) this.cycleSpecial(pl, 'd'); }
      else pl.update(dt, steer(pl, formationSpot(this, pl)));
    }
    this.checkFormationKeys();

    // 5.0: esperando o apito de início: ninguém saca (o tempo da CPU para sacar conta depois do apito)
    if (this.apitoEspera > 0) {
      this.apitoEspera -= dt;
      this.timer = 0;
      sv.update(dt, null);
      this.ball.hold(this.serveBallPos());
      return;
    }

    if (this.pendingServe) {
      sv.update(dt, null);
      this.pendingServe.t -= dt;
      if (this.pendingServe.t <= 0) this.launchServe();
      else this.ball.hold(this.serveBallPos());
      return;
    }

    const n = this.pilotOf(sv);
    if (n) {
      const input = this.portOf(n);
      sv.update(dt, { x: 0, z: sv.hold ? 0 : input.z, mul: 0.6 });
      sv.x = sv.side * 9.7;
      sv.z = Math.max(-4.2, Math.min(4.2, sv.z));
      if (!sv.hold) {
        const key = ['A', 'B'].find(k => input.pressed(k));
        if (key) sv.hold = key;
      }
      if (sv.hold && (input.released(sv.hold) || !input.down(sv.hold))) {
        this.startServe(sv, sv.hold, this.aimFrom({ x: input.x, z: input.z }, sv));
        sv.hold = null;
      }
      this.setHoldTelegraph(sv);
    } else {
      sv.update(dt, null);
      sv.telegraph = this.timer > 0.8 ? 'kick' : null;
      // holdServe: tutorial (lição sem bola) — a CPU não saca
      if (this.timer > (this.practice ? 1.8 : 1.3) && !this.holdServe) this.startServe(sv, this.practice || Math.random() < 0.5 ? 'B' : 'A', this.practice ? { f: 0, l: 0 } : { f: rand(-0.5, 0.8), l: rand(-1, 1) });
    }
    this.ball.hold(this.serveBallPos());
  }

  startServe(sv, btn, aim) {
    sv.startSwing('serve', btn, aim, 'kick', false);
    sv.telegraph = null;
    this.pendingServe = { sv, mv: btn === 'A' ? MOVES.saqueForte : MOVES.saqueColocado, aim, t: 0.13, tipo: btn === 'A' ? 'forte' : 'viagem' };
  }

  launchServe() {
    const { sv, mv, aim, tipo } = this.pendingServe;
    // 5.0: cada tipo de saque com os seus números (partida5 saque.forte / saque.viagem; antigo: saque plano)
    const SQ = V5.saque || {}, sq = SQ[tipo] || SQ;
    this.pendingServe = null;
    this.lastSpecial = null; // 5.0: saque nunca é especial
    tune.miss = sv.mods.miss;
    // 5.0: saque do jogador humano — o LS desloca o alvo (frente/trás e lados), sem ajudas visuais
    const human = this.tilt && !sv.ai;
    const res = mv.exec(this.ctxFor(sv, human ? { f: 0, l: 0 } : aim, 1));
    tune.miss = MISS_DEFAULT;
    if (human && aim) {
      const to = res.traj.to, dir = -sv.side;
      to.x += dir * (aim.f || 0) * (+sq.profundidade || 0);
      to.z = Math.max(-4.4, Math.min(4.4, to.z + (aim.l || 0) * (+sq.lateral || 0)));
      if (to.x * dir < 0.6) to.x = dir * 0.6; // passa a rede
      // o LS leva até as linhas, não para fora (a Precisão ainda espalha um pouco)
      to.x = dir * Math.min(Math.abs(to.x), COURT.halfLen - 0.4); to.z = Math.max(-(COURT.halfWid - 0.3), Math.min(COURT.halfWid - 0.3, to.z));
    }
    // 5.0: força (× velocidade) e chance de Banana Shot (curva lateral) do tipo de saque — jogador e CPU
    if (this.tilt && Math.random() < (+sq.banana || 0)) { res.traj.bend = (Math.random() < 0.5 ? -1 : 1) * (+V5.bananaCurva || 1.4); res.banana = true; }
    this.applyWeather(res.traj, sv);
    this.ball.launchPath(this.ball.pos, res.traj, { speed: sv.mods.speed * (this.tilt ? Math.max(0.2, 1 + (+sq.forca || 0)) : 1), banana: !!res.banana });
    this.lastToucher = sv;
    this.lastTeam = sv.team;
    this.teams[sv.team].touches = 3; // quem saca não pode tocar de novo
    this.state = 'rally';
    this.emit('hit', { player: sv, move: mv, speed: Math.hypot(this.ball.vel.x, this.ball.vel.y, this.ball.vel.z) });
    this.emit('callout', { text: res.banana ? mv.name + ' · BANANA SHOT!' : mv.name, small: true, team: sv.team });
    this.onPathChange();
  }

  // R: na dupla troca quem fica na rede; na trinca, passa a vez da rede para o próximo.
  // 5.0: na dupla, Select passa para a próxima formação da lista (src/data/partida5.js); na trinca,
  // passa a vez da rede para o próximo
  toggleFormation(ti) {
    if (this.size < 2) return;
    const t = this.teams[ti];
    if (this.size === 2) {
      const list = formations();
      t.formIdx = (t.formIdx + 1) % list.length;
      // 5.0: ao voltar a uma formação, os dois trocam de posição em relação à última vez nela (vale para
      // qualquer formação da lista, inclusive as novas); na primeira vez, cada um fica com a posição que tinha
      if (!t.formNet) t.formNet = {};
      if (formationHelp().inverter && t.formNet[t.formIdx] != null) t.netIdx = (t.formNet[t.formIdx] + 1) % this.size;
      t.formNet[t.formIdx] = t.netIdx;
      this.emit('formation', { team: ti, name: list[t.formIdx].nome });
      this.emit('callout', { text: list[t.formIdx].nome, small: true, team: ti });
      return;
    }
    t.netIdx = (t.netIdx + 1) % this.size;
    this.emit('formation', { team: ti });
  }

  // ---------------- rali ----------------
  stepRally(dt) {
    this.checkFormationKeys();
    // humanos (e parceiros sem controle no modo 'switch'); os atletas da CPU ficam com cpuUpdate
    for (const pl of this.players) {
      if (pl.ai) continue;
      // 5.2: quem está mirando não anda (o analógico aponta a seta); no ar, segue o embalo do pulo em câmera lenta
      if (this.tiltPause && this.tiltPause.pl === pl) {
        if (pl.state === 'ground') { pl.vx = 0; pl.vz = 0; }
        pl.update(dt, null);
        continue;
      }
      const n = this.pilotOf(pl);
      if (n) this.humanInput(pl, this.portOf(n), dt);
      else pl.update(dt, pl.canAct() ? steer(pl, formationSpot(this, pl)) : null);
    }
    for (const ti of this.cpuTeams) cpuUpdate(this, dt, ti);
    this.checkDiveClash(); // 5.2: dois parceiros de carrinho ao mesmo tempo se chocam

    // atleta deslizando até a bola (a bola espera; o toque sai no fim do deslize)
    if (this.glide) { this.stepGlide(dt); this.updateFacing(); return; }

    const ev = this.ball.step(dt);
    if (ev === 'net') { this.emit('net'); this.onPathChange(); }
    if (ev === 'land') { this.onLand(); return; }

    for (const pl of this.players) {
      if (this.state !== 'rally' || this.tiltPause) break; // 5.2: ninguém toca na bola enquanto alguém mira
      if (this.tilt && this.tryTiltCatch(pl)) break; // Modo Tilt: bola na hitbox de quem segura o botão
      if (this.tryContact(pl)) break;
    }
    if (this.state === 'rally' && !this.tiltPause) this.autoPartnerDomain();
    this.updateFacing();
  }

  // 5.2: choque de carrinhos entre parceiros (src/data/partida5.js → choqueCarrinho). Se os dois atletas da mesma
  // dupla estão de carrinho ao mesmo tempo e as hitboxes do carrinho se tocam (as elipses de alcance × largura),
  // os dois são atirados para lados opostos (um para longe do outro), "distancia" m em "tempo" s, e ficam
  // deitados como no fim do carrinho. ativo = false desliga a regra.
  checkDiveClash() {
    const C = V5.choqueCarrinho || {};
    if (C.ativo === false) return;
    const dist = Math.max(0, +(C.distancia ?? 2)), T = Math.max(0.05, +(C.tempo ?? 0.35));
    for (const t of this.teams) {
      const ds = this.teamPlayers(t.id).filter(p => p.state === 'dive');
      for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
        const a = ds[i], b = ds[j];
        if (a.state !== 'dive' || b.state !== 'dive') continue;
        const ca = a.reachCenter(), cb = b.reachCenter();
        const rx = this.reachFor(a, this.moveFor(a)) + this.reachFor(b, this.moveFor(b));
        const rz = this.sideReachFor(a) + this.sideReachFor(b);
        const ex = (cb.x - ca.x) / rx, ez = (cb.z - ca.z) / rz;
        if (ex * ex + ez * ez > 1) continue;
        // direção: do centro de um para o do outro (corpos; empatados, as hitboxes; em cima um do outro, mar / orla)
        let ux = b.x - a.x, uz = b.z - a.z;
        if (Math.hypot(ux, uz) < 0.05) { ux = cb.x - ca.x; uz = cb.z - ca.z; }
        if (Math.hypot(ux, uz) < 0.05) { ux = 0; uz = 1; }
        a.throwAway(-ux, -uz, dist, T);
        b.throwAway(ux, uz, dist, T);
        this.emit('choqueCarrinho', { a, b, dist });
      }
    }
  }

  // ---------- Modo Tilt ----------
  // 5.0: X (A) / B seguram a hitbox em 3 partes (inferior, tronco, superior); a parte em que a bola
  // entra e o toque escolhem o golpe (src/data/partida5.js, golpesZona). A bola é a do botão.
  // Golpe base de cada animação no toque (para a nota da ação e a física de reserva)
  baseMoveId(anim, key, air, touchNo) {
    const t = Math.min(3, Math.max(1, touchNo));
    const by = {
      header: ['cabeca', 'cabecaSet', 'cabecada'], chest: ['peito', 'ombro', 'chuteColocado'], shoulder: ['peito', 'ombro', 'pingo'],
      poke: ['pe', 'naFita', 'pingo'], thigh: ['pe', 'ombro', 'chuteColocado'], kick: ['pe', 'naFita', 'chuteColocado'],
    }[anim];
    return by ? by[t - 1] : pickMove(key, air, t);
  }
  tiltMove(pl, key, air = pl.state === 'air') {
    const touchNo = Math.min(this.touchNoFor(pl), 3);
    const mv = MOVES[pickMove(key, air, touchNo)];
    return { ...mv, id: mv.id, name: tiltName(touchNo, air, key) || mv.name, anim: mv.anim, band: zoneBand(heightOf(pl.char)), reach: this.ballReach(key, air) || mv.reach, zoned: true };
  }
  // o golpe da parte da hitbox em que a bola está (sorteado pelos pesos)
  zonedMove(pl, key, air, touchNo) {
    const zone = zoneAt(this.ball.pos.y - pl.y, this.bandPadFor(pl), heightOf(pl.char)) || 'tronco';
    const g = zoneMove(zone, touchNo);
    const anim = (g && g.anim) || 'chest';
    const base = MOVES[this.baseMoveId(anim, key, air, touchNo)] || MOVES[pickMove(key, air, touchNo)];
    return { ...base, id: base.id, name: (g && g.nome) || base.name, anim, band: zoneBand(heightOf(pl.char)), reach: this.ballReach(key, air) || base.reach, zone };
  }
  // 5.0: alcance da hitbox (frente/trás) de cada bola (X / B, no chão e no ar; editor de golpes → reach);
  // sem valor próprio, o de "Segurar e mirar" do editor da Partida (controle.mira.alcance)
  ballReach(key, air) { const b = (air ? TILT.data.air : TILT.data.ground) || {}; return +((b[key] || {}).reach) || TILT.reach; }
  // especial do slot (a1 / a2 no LB, d1 / d2 no RB; 50% ou 100% pela barra) escolhido na seleção
  tiltSpecialId(pl, slot) {
    const id = pl.tiltSp && pl.tiltSp[slot];
    return id && MOVES[id] ? id : null;
  }
  // golpe armado: 'A' / 'B' (bola do botão) ou 'Sa1' / 'Sa2' / 'Sd1' / 'Sd2' (especial; hitbox inteira)
  tiltHoldMove(pl, hk) {
    if (hk && hk[0] === 'S') {
      const slot = hk.slice(1), id = this.tiltSpecialId(pl, slot);
      if (!id) return null;
      const mv = MOVES[id], sp = tiltSpecial(id);
      const name = sp && sp.name ? sp.name.toUpperCase() + '!' : mv.name;
      // 5.0: o especial de 50% tem hitbox menor (altura e alcance × niveis[50].hitbox)
      const hbx = levelFx(slot).hitbox, band = specialBand(heightOf(pl.char));
      return { ...mv, id, name, anim: mv.anim, band: [band[0], band[1] * hbx], reach: ((sp && sp.reach) || mv.reach || 1.75) * hbx, special: true, slot };
    }
    return this.tiltMove(pl, hk);
  }
  holdKey(hk) { return hk && hk[0] === 'S' ? SLOTS[hk.slice(1)].key : hk; }
  // direção automática do especial: defesa antes do 3º toque = para o parceiro; senão, para o
  // ponto do campo adversário mais longe dos defensores
  autoAngle(pl, mv, touchNo) {
    const p = this.autoPoint(pl, mv, touchNo);
    return Math.atan2(p.z - pl.z, p.x - pl.x);
  }
  // o ponto da direção automática (a CPU também usa a distância até ele para esticar a seta)
  autoPoint(pl, mv, touchNo) {
    const mate = this.partnerOf(pl);
    const def = (V5.especiais[mv.id] || {}).tipo === 'defesa';
    if (def && touchNo < 3 && mate && mate !== pl) return { x: mate.x, z: mate.z };
    const opp = this.teamPlayers(1 - pl.team), x = -pl.side * 5.2;
    let best = 0, bd = -1;
    for (const z of [-3.4, -1.7, 0, 1.7, 3.4]) {
      const d = opp.length ? Math.min(...opp.map(o => Math.hypot(o.x - x, o.z - z))) : 0;
      if (d > bd) { bd = d; best = z; }
    }
    return { x, z: best };
  }
  // 5.0: especial de defesa no 1º ou 2º toque: vai direto no parceiro (sem mira) e dá a "levantada perfeita"
  defToMate(pl, mv, touchNo) {
    const mate = this.partnerOf(pl);
    return !!(mv && mv.id && typeOfSpecial(mv.id) === 'defesa' && touchNo < 3 && mate && mate !== pl);
  }
  // jogador humano segurando X/B (ou com especial armado) e a bola entrou na hitbox: o tempo para
  // para mirar (5.0: B no ar também é mirado, e dá o bônus do passe no ar); especial com o botão já solto sai na direção automática.
  tryTiltCatch(pl) {
    const armed = pl.armed && this.clock <= pl.armed.until ? pl.armed.hold : null;
    const hk = pl.hold || armed;
    if (pl.ai || !hk || pl.swing || !pl.canAct()) return false;
    let mv = this.tiltHoldMove(pl, hk);
    if (!mv || !this.inZone(pl, mv)) return false;
    const touchNo = this.touchNoFor(pl);
    if (touchNo > 3) { pl.hold = null; pl.armed = null; this.fault(pl.team, '4 TOQUES!'); return true; }
    const special = hk[0] === 'S', air = pl.state === 'air';
    const key = special ? (pl.holdBtn || this.holdKey(hk)) : hk; // o botão que está sendo segurado (LB / RB)
    if (!special) mv = this.zonedMove(pl, key, air, Math.min(touchNo, 3));
    const slot = special ? hk.slice(1) : null;
    // 5.0: todo golpe (especial também) começa onde o analógico aponta; sem direção, a última direção do atleta
    const tp = { pl, n: this.pilotOf(pl), key, kind: special ? 'S' : key, special, slot, cost: special ? costOf(slot) : 0, air, mv, touchNo,
      angle: this.directAngle(pl, this.setaAngOf(pl)), t: 0 };
    // 5.0 Modo Seta Oculta: a seta só aparece quando o direcional aponta (e então gira a partir dali)
    if (this.setaOf(pl) === 'oculta') { const input = this.portOf(tp.n); tp.hidden = Math.hypot(input.x, input.z) <= 0.3; }
    pl.armed = null;
    if (special && (!pl.hold || this.defToMate(pl, mv, touchNo))) { this.tiltHit(tp); return true; } // já soltou (ou defesa para o parceiro): sem mira
    this.tiltPause = tp;
    this.emit('tilt', { player: pl, key, special, air, name: special ? mv.name.replace('!', '') : `${mv.name} · ${tiltBall(key, air).name}` });
    return true;
  }
  // 5.0: mira direta — a direção do analógico agora (sem direção: fica a que já estava)
  directAngle(pl, keep) {
    const input = this.portOf(this.pilotOf(pl));
    return input && Math.hypot(input.x, input.z) > 0.3 ? Math.atan2(input.z, input.x) : keep;
  }
  stepTiltPause(dt) {
    const tp = this.tiltPause;
    tp.shownT = tp.t; // o tamanho da seta que o jogador está vendo agora (soltou: vale este)
    // 5.0 mira Padrão: enquanto a seta está oculta nada muda (não cresce nem conta a pausa); começa ao apontar
    if (!tp.hidden) tp.t += dt;
    const input = this.portOf(tp.n);
    // o direcional (d-pad, setas/WASD ou analógico; cima, baixo, esquerda, direita e diagonais)
    // aponta para onde a seta deve ir — já vem convertido para o chão conforme a câmera;
    // a seta gira até lá pelo caminho mais curto
    const mag = Math.hypot(input.x, input.z);
    if (tp.hidden && mag > 0.3) { tp.angle = Math.atan2(input.z, input.x); tp.hidden = false; } // Seta Oculta: aparece onde apontou
    else if (mag > 0.3) { // a seta gira a partir dali
      const d = Math.atan2(Math.sin(Math.atan2(input.z, input.x) - tp.angle), Math.cos(Math.atan2(input.z, input.x) - tp.angle));
      const step = tiltTurnSpeed(tp.special ? 'S' : tp.key) * dt; // 5.0: giro de cada seta
      tp.angle += Math.abs(d) <= step ? d : Math.sign(d) * step;
    }
    // 5.0 modo Padrão: na mira de um golpe normal, LB / RB (um toque) trocam o golpe pelo especial de
    // ataque / defesa (o nível vem da barra). Sem toque duplo (X X / B B / LB LB / RB RB).
    if (!tp.special) for (const k of ['L', 'R']) if (input.pressed(k) && this.upgradeTilt(tp, this.novoSlot(tp.pl, k), k)) return;
    // soltou o botão (ou acabou o tempo — depois de mostrar a seta no tamanho máximo por um quadro): decide
    if (!input.down(tp.key) || tp.shownT >= TILT.maxPause) {
      tp.held = Math.min(tp.shownT, TILT.maxPause); // 5.0: a seta para no tamanho que o jogador viu ao soltar / acabar o tempo (esperar também é escolha)
      this.commitTilt();
    }
  }
  // 5.0: troca o golpe normal da mira pelo especial do slot (LB: a1 / a2, RB: d1 / d2); key = botão segurado agora
  upgradeTilt(tp, slot, key) {
    const pl = tp.pl;
    if (!slot) return false;
    const cost = costOf(slot);
    if (!this.tiltSpecialId(pl, slot)) return false;
    if (pl.meter < cost) { this.emit('callout', { text: `BARRA ${Math.floor(pl.meter)}% · PRECISA ${cost}%`, small: true, team: pl.team }); return false; }
    const mv = this.tiltHoldMove(pl, 'S' + slot);
    if (!mv) return false;
    Object.assign(tp, { key, special: true, slot, cost, kind: 'S', mv, angle: tp.angle, t: 0, held: null }); // a seta volta a 70%
    pl.hold = 'S' + slot; pl.holdBtn = key;
    if (this.defToMate(pl, mv, tp.touchNo)) { this.commitTilt(); return true; } // defesa: direto no parceiro, sem mira
    this.emit('tilt', { player: pl, key, special: true, air: tp.air, name: mv.name.replace('!', '') });
    return true;
  }
  // 5.0: quanto a seta da pausa está esticada agora (para no tamanho de quando o botão foi solto)
  tiltStretchNow(tp) { return tiltStretch(tp.held != null ? tp.held : Math.min(tp.t, TILT.maxPause), tp.special ? 'S' : tp.key); }
  commitTilt() {
    const tp = this.tiltPause;
    // 5.0 mira Padrão: soltou sem ter direcionado (a seta nem apareceu) = aponta para a rede, reto
    // (com a distância e a área normais da bola: 100%, sem a esticada da seta)
    if (tp.hidden) tp.angle = Math.atan2(0, -tp.pl.side);
    tp.stretch = tp.hidden ? null : this.tiltStretchNow(tp);
    this.tiltPause = null;
    this.emit('tiltEnd', { player: tp.pl });
    this.tiltHit(tp);
  }
  tiltHit(tp) {
    const pl = tp.pl;
    pl.hold = null;
    if (tp.special) pl.startSwing('special', null, { f: 0, l: 0 }, tp.mv.anim, pl.state === 'air');
    else pl.startSwing('hit', tp.key, { f: 0, l: 0 }, tp.mv.anim, tp.air);
    pl.swing.hit = true;
    pl.swing.specialId = tp.special ? tp.mv.id : null;
    pl.swing.cost = tp.cost;
    pl.swing.slot = tp.slot || null;
    pl.swing.tilt = { key: tp.key, special: tp.special, slot: tp.slot || null, air: tp.air, angle: tp.angle, id: tp.mv.id, zone: tp.mv.zone || null, stretch: tp.stretch || null, want: tp.want || null,
      from: this.aimOrigin(pl, tp.special ? 'S' : tp.key) }; // 5.0: a seta sai daqui (o deslize até a bola não muda onde ela cai)
    if (this.startApproach(pl, tp.mv, { f: 0, l: 0 }, tp.touchNo)) return; // 5.0: chega até a bola antes do toque
    this.performHit(pl, tp.mv, { f: 0, l: 0 }, tp.touchNo);
  }
  // 5.0: toque da CPU com as regras do jogador: golpe pela parte da hitbox, bola do botão e a
  // direção (para a parceira nos passes; no ataque, o canto mais vazio — ou um ponto qualquer do
  // campo deles quando a CPU "não pensa", pela esperteza do nível)
  cpuTiltHit(pl, key, touchNo, plan) {
    const air = pl.state === 'air', t = Math.min(touchNo, 3);
    const mv = this.zonedMove(pl, key, air, t);
    const to = this.tiltTarget(pl, !!plan.attack), o = this.aimOrigin(pl, key); // 5.0: da origem da seta
    const angle = Math.atan2(to.z - o.z, to.x - o.x);
    // 5.0: a CPU segue a regra da seta que estica: "espera" o tanto que leva a bola até o ponto escolhido
    const want = Math.hypot(to.x - o.x, to.z - o.z);
    this.tiltHit({ pl, key, special: false, air, mv, touchNo, angle, cost: 0, want });
  }
  // 5.0: para onde vai o toque: na parceira (passe) ou, no ataque, o canto mais vazio (ou um ponto
  // qualquer do campo deles quando a CPU "não pensa", pela esperteza do nível)
  tiltTarget(pl, attack) {
    const mate = this.partnerOf(pl);
    if (!attack && mate && mate !== pl) return { x: mate.x, z: mate.z };
    if (!pl.ai || Math.random() < this.paramsOf(pl).smart) return this.autoPoint(pl, { id: null }, 3);
    return { x: -pl.side * rand(2.5, 8), z: rand(-3.8, 3.8) };
  }
  // 5.0: toque que chegou sem a regra da 5.0 (reserva): vira X no 3º toque (ataque) ou B (passe),
  // com a bola do botão e a parte da hitbox, como o toque da CPU (cpuTiltHit)
  tiltFallback(pl, touchNo) {
    const key = touchNo >= 3 ? 'A' : 'B', air = pl.state === 'air';
    const zm = this.zonedMove(pl, key, air, Math.min(touchNo, 3)), to = this.tiltTarget(pl, key === 'A'), o = this.aimOrigin(pl, key);
    return { key, special: false, slot: null, air, angle: Math.atan2(to.z - o.z, to.x - o.x), id: zm.id, zone: zm.zone || null,
      stretch: null, want: pl.ai ? Math.hypot(to.x - o.x, to.z - o.z) : null, from: o };
  }
  // troca a trajetória do golpe pela bola do botão (ou do especial), na direção escolhida
  // 5.0: a esticada da seta deste golpe (null = sem pausa de mira: distância normal). A CPU escolhe
  // a esticada que leva a bola até o ponto que ela quer (want, m), com o erro de mira do nível.
  stretchFor(pl, tl, base) {
    if (tl.stretch) return tl.stretch;
    if (pl.ai && tl.want) {
      const want = tl.want + (Math.random() * 2 - 1) * this.paramsOf(pl).aimErr * 0.5;
      return tl.stretch = tiltStretchFor(want / Math.max(0.5, base), tl.special ? 'S' : tl.key);
    }
    return null;
  }
  // 5.0: distância (m) e raio (m) da área do golpe antes da esticada — os mesmos que a seta da mira
  // desenha (src/render.js), para a bola cair sempre dentro do círculo: especial = specialDefs × nível;
  // golpe normal = a bola do botão com o efeito da parte da hitbox (distancia e precisao)
  tiltAimBase(tl) {
    if (tl.special) {
      const sp = tiltSpecial(tl.id);
      if (!sp) return null;
      const simple = tiltBall(typeOfSpecial(tl.id) === 'defesa' ? 'B' : 'A', false).radius || 1.5;
      return { dist: Math.max(1, sp.dist), radius: Math.max(0.1, simple * levelFx(tl.slot).area) };
    }
    const c = tiltBall(tl.key, tl.air), fx = ((V5.zonas || {})[tl.zone] || {}).efeito || {};
    return { dist: Math.max(0.5, c.dist * (1 + (+fx.distancia || 0))), radius: Math.max(0.1, c.radius * (1 - (+fx.precisao || 0))) };
  }
  // 5.0: Banana Shot de cada golpe (editor de golpes → Golpes do jogo; src/data/tilt.js): banana true =
  // sai em Banana Shot com bananaChance % de chance; false = nunca; sem valor = como antes (fallback)
  bananaRoll(o, fallback = 0) {
    const b = o ? o.banana : undefined;
    const ch = b === true ? (+o.bananaChance || 0) / 100 : b === false ? 0 : fallback;
    return ch > 0 && Math.random() < ch;
  }
  bananaBend() { return (Math.random() < 0.5 ? -1 : 1) * (+V5.bananaCurva || 1.4); }
  applyTilt(res, pl, tl, touchNo = 1) {
    const miss = pl.mods.miss, away = Math.cos(tl.angle) || -pl.side;
    if (tl.special) {
      // especial: a trajetória e a distância do Tilt (specialDefs), para onde a seta aponta
      const sp = tiltSpecial(tl.id);
      if (sp && this.defToMate(pl, { id: tl.id }, touchNo)) {
        // 5.0: defesa especial — a bola cai exatamente onde o parceiro alcança, com a trajetória do especial
        const mate = this.partnerOf(pl), at = mate.reachCenter();
        res.aimC = at; res.toMate = mate; res.deceptive = false;
        res.traj = { to: { x: at.x, z: at.z }, model: sp.model, apex: sp.apex, launch: sp.launch || 0, bend: 0, pace: sp.pace, altRef: alturaRef(sp), altVar: alturaVar() };
        return;
      }
      if (sp) {
        // 5.0: a área onde cai = a da bola simples do tipo (ataque = X, defesa = B) × a precisão do
        // nível do botão (50% menos precisa que 100%; as duas mais precisas que a simples)
        const ab = this.tiltAimBase(tl), st = this.stretchFor(pl, tl, ab.dist); // 5.0: a seta que estica (distância e área)
        const radius = Math.max(0.1, ab.radius * (st ? st.area : 1));
        const ctr = tiltAimAt(tl.from || pl, ab.dist * (st ? st.len : 1), radius, tl.angle); res.aimC = ctr;
        // 5.0: Banana Shot do especial (editor de golpes; sem valor = nunca, como antes)
        let bend = sp.bend || 0;
        if (this.bananaRoll(sp, 0)) { bend = this.bananaBend(); res.banana = true; }
        res.traj = { to: tiltPoint(ctr, miss, Math.random, away),
          model: sp.model, apex: sp.apex, launch: sp.launch || 0, bend, pace: sp.pace, altRef: alturaRef(sp), altVar: alturaVar() };
        return;
      }
      const to = res.traj.to, dist = Math.max(1.5, Math.hypot(to.x - pl.x, to.z - pl.z));
      res.traj.to = tiltPoint(tiltAimAt(pl, dist, 1, tl.angle), miss, Math.random, away);
      return;
    }
    const c = tiltBall(tl.key, tl.air);
    // 5.0: a CPU erra a direção um pouco (o erro de mira do nível)
    if (pl.ai && !tl.special) tl.angle += (Math.random() * 2 - 1) * this.paramsOf(pl).aimErr * 0.25;
    // 5.0: ○ no ar não vai mais direto para o parceiro: é mirado como os outros (dist e radius de air.B)
    // e o próximo toque do time ganha o bônus do passe no ar (src/data/partida5.js → bonusPassePulo)
    if (tl.air && tl.key === 'B') res.airPass = true;
    // □ no ar: sai no ângulo dado (45°) — sem ar, a bola sobe d·tan(θ)/4 até o pico
    let apex = tl.air && tl.key === 'A' ? this.ball.pos.y + c.dist * Math.tan((c.angle || 45) * Math.PI / 180) / 4 : c.apex;
    // 5.0: a parte da hitbox mexe na bola (src/data/partida5.js → zonas.*.efeito):
    // em cima = um pouco mais alta, precisa e forte; embaixo = o espelho; Banana Shot = curva lateral
    const fx = ((V5.zonas || {})[tl.zone] || {}).efeito || {};
    apex *= 1 + (+fx.altura || 0);
    res.forceMul = 1 + (+fx.forca || 0);
    // 5.0: a parte da hitbox também muda a distância da bola (efeito.distancia: + mais longe, − mais curta)
    const ab = this.tiltAimBase(tl);
    const st = this.stretchFor(pl, tl, ab.dist); // 5.0: a seta que estica: a bola cai na ponta dela, área junto
    const radius = Math.max(0.1, ab.radius * (st ? st.area : 1));
    const ctr = tiltAimAt(tl.from || pl, ab.dist * (st ? st.len : 1), radius, tl.angle); res.aimC = ctr;
    let bend = c.bend || 0;
    // 5.0: o passe (botão B) nunca sai em Banana Shot; só o ataque (X) — a não ser que o golpe tenha o
    // seu Banana Shot no editor de golpes (aí vale a chance do golpe no lugar da da parte da hitbox)
    if (this.bananaRoll(c, tl.key !== 'B' ? (+fx.banana || 0) : 0)) { bend = this.bananaBend(); res.banana = true; }
    res.traj = { to: tiltPoint(ctr, miss, Math.random, away), model: c.model, apex, launch: c.launch || 0, pace: c.pace, bend,
      altRef: alturaRef(tl.air && tl.key === 'A' ? { dist: c.dist, angle: c.angle || 45 } : c), altVar: alturaVar() }; // 5.2: assinatura de altura
    res.deceptive = false;
  }

  // Modo Tilt: o carrinho do jogador humano usa a trajetória do Tilt (src/data/tilt.js, carrinho), reto rumo à rede
  applyTiltDive(res, pl) {
    const c = TILT.data.carrinho;
    if (!c) return;
    const ang = Math.atan2(0, -pl.side);
    // 5.0: Banana Shot do carrinho (editor de golpes; sem valor = nunca, como antes)
    let bend = c.bend || 0;
    if (this.bananaRoll(c, 0)) { bend = this.bananaBend(); res.banana = true; }
    res.traj = { to: tiltPoint(tiltAimAt(pl, c.dist, c.radius, ang), pl.mods.miss, Math.random, -pl.side), model: c.model, apex: c.apex, launch: c.launch || 0, pace: c.pace, bend, altRef: alturaRef(c), altVar: alturaVar() };
    res.deceptive = false;
  }

  // Ataque muito rápido em cima do parceiro sem controle: se a bola entra na hitbox
  // dele, ele domina sozinho (peito ou pé, conforme a altura) com 80% de chance.
  autoPartnerDomain() {
    const b = this.ball;
    if (!b.live || b.held) return;
    if (Math.hypot(b.vel.x, b.vel.y, b.vel.z) < P.autoDomSpeed) return;
    for (const t of this.teams) {
      if (!t.human || t.pilot !== 'switch' || this.lastTeam === t.id) continue;
      for (const pl of this.teamPlayers(t.id)) {
        if (pl === this.controlledOf(t.id) || pl.state !== 'ground' || pl.swing) continue;
        // 5.0: o domínio sozinho é um passe (B) com a hitbox em 3 partes, na direção da parceira
        if (this.tilt) {
          const mv = this.tiltHoldMove(pl, 'B');
          if (!mv || !this.inZone(pl, mv)) continue;
          if (b.autoRoll === undefined) b.autoRoll = Math.random() < P.autoDomChance;
          if (!b.autoRoll) return;
          const touchNo = this.touchNoFor(pl);
          if (touchNo > 3) return;
          this.cpuTiltHit(pl, 'B', touchNo, { attack: false });
          this.emit('auto', { player: pl });
          return;
        }
        for (const id of ['peito', 'pe']) {
          const mv = MOVES[id];
          if (!this.inZone(pl, mv)) continue;
          if (b.autoRoll === undefined) b.autoRoll = Math.random() < P.autoDomChance;
          if (!b.autoRoll) return;
          pl.startSwing('hit', mv.btn, { f: 0, l: 0 }, mv.anim, false);
          if (this.tryContact(pl)) this.emit('auto', { player: pl });
          return;
        }
      }
    }
  }

  // Quem vai dominar ou levantar vira de frente para a bola desde antes do toque
  // (ex.: o jogador da rede se vira para receber o passe que vem do fundo).
  // No 3º toque (ataque) e sem bola vindo, todos olham para a rede.
  updateFacing() {
    for (const t of this.teams) {
      const tps = this.teamPlayers(t.id);
      const plan = this.cpu.plans[t.id];
      const incoming = this.ball.live && this.ball.contactPoint(1.2, t.side);
      let receiver = plan && plan.receiver;
      if (t.human) {
        if (t.pilot === 'switch') receiver = this.controlledOf(t.id);
        else if (incoming && !receiver) receiver = this.lastTeam === t.id && this.lastToucher ? this.receiverAfter(this.lastToucher) : this.coverOf(t.id, incoming);
      }
      for (const pl of tps) {
        if (pl.state === 'dive' || pl.state === 'down' || pl.swing) continue; // não gira no meio do golpe
        let face = -pl.side;
        if (pl === receiver && incoming && this.touchNoFor(pl) < 3) {
          const dx = this.ball.pos.x - pl.x;
          if (Math.abs(dx) > 0.35) face = Math.sign(dx);
          else face = pl.facing; // bola por cima: mantém para não ficar girando
        }
        pl.facing = face;
      }
    }
  }

  humanInput(pl, input, dt) {
    const dir = { x: input.x, z: input.z };
    const mag = Math.hypot(dir.x, dir.z);
    if (this.tilt && pl.canAct()) {
      // 5.0 modo Padrão: segurar X (A) / B arma a hitbox em 3 partes (o toque sai quando a bola entra nela —
      // tryTiltCatch); soltar sem bola não faz nada. LB / RB (um toque) = especial de ataque / defesa (o nível
      // vem da barra; segurando dá para mirar; soltando, o especial fica armado V5.armado s e sai na direção
      // automática). LT / RT trocam o especial de ataque / defesa. A pula (A + X / A + B = golpe no ar); Y carrinho.
      if (input.pressed('L2')) this.cycleSpecial(pl, 'a');
      if (input.pressed('R2')) this.cycleSpecial(pl, 'd');
      if (!pl.swing) {
        const key = ['A', 'B', 'L', 'R'].find(k => input.pressed(k));
        if (key === 'A' || key === 'B') pl.hold = key;
        else if (key) {
          const slot = this.novoSlot(pl, key), t = slot[0];
          if (pl.meter >= costOf(t + '1') && this.tiltSpecialId(pl, slot)) { pl.hold = 'S' + slot; pl.holdBtn = key; pl.armed = null; }
          else this.emit('callout', { text: this.tiltSpecialId(pl, slot) ? `BARRA ${Math.floor(pl.meter)}% · PRECISA ${costOf(t + '1')}%` : 'SEM ESPECIAL', small: true, team: pl.team });
        }
      }
      if (pl.hold && !input.down(pl.hold[0] === 'S' && pl.holdBtn ? pl.holdBtn : this.holdKey(pl.hold))) {
        if (pl.hold[0] === 'S') pl.armed = { hold: pl.hold, until: this.clock + (+V5.armado || 0) };
        pl.hold = null;
      }
      if (pl.armed && this.clock > pl.armed.until) pl.armed = null;
      if (input.pressed('C') && pl.state === 'ground' && !pl.swing) pl.jump();
      if (input.pressed('D') && pl.state === 'ground' && !pl.swing) {
        let d = dir;
        if (mag < 0.35) {
          const c = this.ball.live ? this.ball.contactPoint(1.0, pl.side) : null;
          d = c ? { x: c.x - pl.x, z: c.z - pl.z } : { x: pl.facing, z: 0 };
        }
        pl.hold = null;
        pl.dive(d);
        this.emit('dive', { player: pl });
      }
    } else if (pl.canAct()) {
      if (!pl.hold && !pl.swing) {
        if (input.pressed('A')) pl.hold = 'A';
        else if (input.pressed('B')) pl.hold = 'B';
      }
      if (pl.hold && (input.released(pl.hold) || !input.down(pl.hold))) {
        this.startHit(pl, pl.hold, this.aimFrom(dir, pl));
        pl.hold = null;
      }
      // △ / U: carrinho na direção do direcional (sem direção: em direção à bola)
      if (input.pressed('D') && pl.state === 'ground' && !pl.swing) {
        let d = dir;
        if (mag < 0.35) {
          const c = this.ball.live ? this.ball.contactPoint(1.0, pl.side) : null;
          d = c ? { x: c.x - pl.x, z: c.z - pl.z } : { x: pl.facing, z: 0 };
        }
        pl.dive(d);
        this.emit('dive', { player: pl });
      }
      if (input.pressed('C')) {
        if (pl.state === 'ground' && !pl.hold && !pl.swing) {
          pl.jump();
        } else if (pl.state === 'air' && pl.meter >= SPECIAL.max && !(pl.swing && pl.swing.kind === 'special')) {
          this.startSpecial(pl, this.aimFrom(dir, pl));
        }
      }
    }
    // Do aperto do botão do golpe até o fim dele, o atleta não se locomove: o direcional
    // serve só para mirar. No chão ele para na hora; no ar segue o embalo do pulo, sem controle.
    // (Modo Tilt: segurando o botão o atleta ainda anda, mais devagar, para buscar a bola)
    const locked = this.tilt ? (pl.swing && pl.swing.kind !== 'dive') : (pl.hold || (pl.swing && pl.swing.kind !== 'dive'));
    if (locked && pl.state === 'ground') { pl.vx = 0; pl.vz = 0; }
    const mul = this.tilt && pl.hold ? TILT.holdMove : 1;
    pl.update(dt, locked ? null : { x: dir.x, z: dir.z, mul });
    this.setHoldTelegraph(pl);
  }

  // Enquanto segura A/B o atleta assume a postura do golpe que vai sair.
  setHoldTelegraph(pl) {
    if (!pl.hold) { pl.telegraph = null; return; }
    if (this.state === 'serve') { pl.telegraph = 'kick'; return; }
    if (this.tilt) { const mv = this.tiltHoldMove(pl, pl.hold); pl.telegraph = mv ? (mv.zoned ? null : mv.anim) : null; return; }
    const mv = MOVES[pickMove(pl.hold, pl.state === 'air', Math.min(this.touchNoFor(pl), 3))];
    pl.telegraph = mv.anim;
  }

  // especial (CPU): id e slot escolhidos no plano; sem id, o especial do próprio atleta
  startSpecial(pl, aim, id = pl.char.special, slot = null) {
    const mv = MOVES[id] || MOVES[pl.char.special];
    pl.hold = null;
    pl.startSwing('special', null, aim, mv.anim, true);
    pl.swing.specialId = mv.id;
    pl.swing.cost = slot ? costOf(slot) : SPECIAL.max;
    pl.swing.slot = slot;
    // 5.0: a trajetória do especial vem de src/data/tilt.js (specialDefs), na direção automática
    if (this.tilt) {
      const tn = Math.min(this.touchNoFor(pl), 3), to = this.autoPoint(pl, mv, tn);
      pl.swing.tilt = { special: true, slot, id: mv.id, key: null, air: pl.state === "air", angle: Math.atan2(to.z - pl.z, to.x - pl.x),
        want: pl.ai ? Math.hypot(to.x - pl.x, to.z - pl.z) : null }; // 5.0: a CPU estica a seta até o ponto
    }
    if (mv.lunge) pl.vx += pl.facing * mv.lunge; // Escorpião: pula para a frente
    this.emit('charge', { player: pl });
  }

  startHit(pl, btn, aim) {
    const air = pl.state === 'air';
    const mv = MOVES[pickMove(btn, air, Math.min(this.touchNoFor(pl), 3))];
    pl.startSwing('hit', btn, aim, mv.anim, air);
  }

  moveFor(pl) {
    const sw = pl.swing;
    if (sw.kind === 'special') {
      const mv = MOVES[sw.specialId] || MOVES[pl.char.special];
      if (!this.tilt) return mv;
      const hk = levelFx(sw.slot).hitbox, band = specialBand(heightOf(pl.char)), sp = tiltSpecial(mv.id);
      return { ...mv, band: [band[0], band[1] * hk], reach: ((sp && sp.reach) || mv.reach || 1.75) * hk, special: true };
    }
    if (sw.kind === 'dive') {
      // Modo Tilt: a hitbox do carrinho do jogador humano vem do Tilt
      const c = this.tilt && TILT.data.carrinho; // 5.0: CPU também
      return c && c.band ? { ...MOVES.carrinho, band: c.band, reach: c.reach || MOVES.carrinho.reach } : MOVES.carrinho;
    }
    return MOVES[pickMove(sw.btn, sw.air, Math.min(this.touchNoFor(pl), 3))];
  }

  // Alcance do toque: o jogador humano tem hitbox maior; a CPU usa o alcance do nível.
  // Golpes com alcance próprio (carrinho, especiais) somam a mesma diferença.
  // 2.0: o alcance do golpe (dados) é o do jogador humano; a CPU tem ele menos a diferença do nível dela
  // 5.0: a CPU tem a mesma hitbox do jogador em todos os níveis (o nível muda reação, mira e erros)
  // 5.2: × o master das hitboxes (editor de golpes → Golpes do jogo)
  reachFor(pl, mv) { return (mv.reach || P.reach) * hitboxMaster(); }
  // Largura da hitbox para os lados: a mesma para todos os golpes (src/data/hitbox.js); a CPU
  // tem menos a diferença do nível dela, como no alcance
  sideReachFor(pl) { return HITBOX.side * hitboxMaster(); }
  // folga de altura da hitbox
  bandPadFor(pl) { return P.bandPad; }

  // 5.0: a bola entrou na hitbox mas longe do corpo — o atleta desliza até ela e só então toca (a bola
  // espera um instante), para parecer que ele realmente a alcançou (src/data/partida5.js, aproximacao)
  startApproach(pl, mv, aim, touchNo) {
    if (this.state !== 'rally') return false;
    const A = V5.aproximacao || {}, near = +(A.perto ?? 0.45);
    const b = this.ball.pos, rc = pl.reachCenter();
    const dx = b.x - rc.x, dz = b.z - rc.z, d = Math.hypot(dx, dz);
    if (!(d > near)) return false;
    const k = (d - near) / d, gap = P.netGap || 0.55;
    let x1 = pl.x + dx * k;
    if (x1 * pl.side < gap) x1 = pl.side * gap; // nunca passa para o outro lado da rede
    const dur = Math.max(+(A.min ?? 0.05), Math.min(+(A.max ?? 0.16), (d - near) / Math.max(0.5, +(A.velocidade ?? 8))));
    this.glide = { pl, mv, aim, touchNo, x0: pl.x, z0: pl.z, x1, z1: pl.z + dz * k, t: 0, dur, ball: { ...b } };
    this.emit('approach', { player: pl, d });
    return true;
  }
  stepGlide(dt) {
    const g = this.glide;
    g.t += dt;
    const u = smoothstep(Math.min(1, g.t / g.dur));
    g.pl.x = g.x0 + (g.x1 - g.x0) * u;
    g.pl.z = g.z0 + (g.z1 - g.z0) * u;
    g.pl.vx = g.pl.vz = 0;
    this.ball.pos = { ...g.ball };
    if (g.t < g.dur) return;
    this.glide = null;
    this.performHit(g.pl, g.mv, g.aim, g.touchNo);
  }

  // A bola está ao alcance deste golpe?
  inZone(pl, mv) {
    const b = this.ball.pos;
    if (!this.ball.live) return false;
    // 5.0: só toca a bola do próprio lado — passou da rede mais que V5.rede.limiteBola (fração da bola), não toca
    if (b.x * pl.side < BALL_R * (1 - 2 * this.netLimit())) return false;
    // Mesmo atleta não toca duas vezes seguidas. No 1x1 pode (até 3 toques), mas só depois
    // que a bola se afasta do pé (0,35 s), para não contar o mesmo golpe duas vezes.
    if (this.lastToucher === pl && (this.size > 1 || this.ball.t < 0.35)) return false;
    // 5.0: a CPU usa a mesma hitbox do jogador.
    // elipse: alcance do golpe para frente/trás, largura universal para os lados
    const hb = pl.setBonus && pl.setBonus.team === pl.team ? pl.setBonus.hitbox : 1; // 5.0: levantada perfeita
    const reach = this.reachFor(pl, mv) * hb, side = this.sideReachFor(pl) * hb;
    const pad = this.bandPadFor(pl);
    const rc = pl.reachCenter();
    const dx = (b.x - rc.x) / reach;
    const dz = (b.z - rc.z) / side;
    if (dx * dx + dz * dz > 1) return false;
    const h = b.y - pl.y;
    return h >= mv.band[0] - pad && h <= mv.band[1] * hb + pad;
  }

  // Área de contato do golpe em andamento (para desenhar a hitbox); null se não está ativo.
  // (Fica visível durante toda a janela ativa, mesmo depois do contato: a CPU bate
  // no mesmo instante em que começa o golpe.)
  activeHitbox(pl) {
    const sw = pl.swing;
    // Modo Tilt: a hitbox aparece enquanto o jogador segura □/○ (e durante a pausa para mirar)
    const paused = this.tiltPause && this.tiltPause.pl === pl;
    const armed = pl.armed && this.clock <= pl.armed.until ? pl.armed.hold : null;
    if (this.tilt && !pl.ai && (pl.hold || armed || paused) && this.state === 'rally') {
      const mv = paused ? this.tiltPause.mv : this.tiltHoldMove(pl, pl.hold || armed), pad = this.bandPadFor(pl);
      if (!mv) return null;
      // 5.0: X / B mostram as 3 partes (cores do editor); o especial, a hitbox inteira
      const zones = mv.special ? null : zoneBands(heightOf(pl.char)).map((z, i, a) => ({ lo: (i ? z.lo : z.lo - pad), hi: (i === a.length - 1 ? z.hi + pad : z.hi), cor: z.cor }));
      const hb = pl.setBonus ? pl.setBonus.hitbox : 1;
      return { reach: this.reachFor(pl, mv) * hb, side: this.sideReachFor(pl) * hb, lo: mv.band[0] - pad, hi: mv.band[1] * hb + pad, c: pl.reachCenter(), zones, special: !!mv.special };
    }
    // 5.0: no golpe (CPU e jogador), as 3 partes com a parte usada em destaque (especial: a hitbox inteira) — nunca
    // a hitbox antiga, de uma peça só (golpe no vazio, sem bola na hitbox: as 3 partes iguais)
    if (this.tilt && sw && sw.kind !== 'serve' && sw.kind !== 'dive' && sw.t <= 0.45 && this.state === 'rally') {
      const tl = sw.tilt || { key: sw.btn === 'A' ? 'A' : 'B', special: sw.kind === 'special' }, pad = this.bandPadFor(pl);
      const mv = tl.special ? this.moveFor(pl) : this.tiltMove(pl, tl.key || 'B');
      const zones = tl.special ? null : zoneBands(heightOf(pl.char)).map((z, i, a) => ({ lo: (i ? z.lo : z.lo - pad), hi: (i === a.length - 1 ? z.hi + pad : z.hi), cor: z.cor, on: tl.zone ? z.key === tl.zone : undefined }));
      return { reach: this.reachFor(pl, mv), side: this.sideReachFor(pl), lo: mv.band[0] - pad, hi: mv.band[1] + pad, c: pl.reachCenter(), zones, special: !!tl.special, used: true };
    }
    if (!sw || sw.kind === 'serve') return null;
    const win = sw.kind === 'dive' ? P.diveTime : sw.kind === 'special' ? 0.36 : P.swingWindow;
    if (sw.t > win) return null;
    const mv = this.moveFor(pl);
    const reach = this.reachFor(pl, mv);
    const pad = this.bandPadFor(pl);
    return { reach, side: this.sideReachFor(pl), lo: mv.band[0] - pad, hi: mv.band[1] + pad, c: pl.reachCenter() };
  }

  tryContact(pl) {
    const sw = pl.swing;
    if (!sw || sw.hit || sw.kind === 'serve') return false;
    const win = sw.kind === 'dive' ? P.diveTime : sw.kind === 'special' ? 0.36 : P.swingWindow;
    if (sw.t > win) return false;
    const mv = this.moveFor(pl);
    if (!this.inZone(pl, mv)) return false;
    sw.hit = true;
    sw.anim = mv.anim;
    sw.tContact = sw.t; // 3.0: tempo do aperto (quanto depois de soltar a bola entrou)
    const touchNo = this.touchNoFor(pl);
    if (touchNo > 3) { this.fault(pl.team, '4 TOQUES!'); return true; }
    if (this.startApproach(pl, mv, sw.aim, touchNo)) return true; // 5.0: chega até a bola antes do toque
    this.performHit(pl, mv, sw.aim, touchNo);
    return true;
  }

  // 5.0: especial de ataque do adversário só é pego com especial de defesa (src/data/partida5.js →
  // contraEspecial). Com qualquer outro toque, quem tocou é empurrado para o fundo (até distanciaMax m,
  // menos um valor fixo por ponto de Força) e a bola sai espirrada: direção sorteada, sem mira. O toque conta.
  contraEspecial(pl, mv, touchNo) {
    const C = V5.contraEspecial || {}, inc = this.lastSpecial;
    if (C.ativo === false || !inc || inc.team === pl.team || inc.tipo !== 'ataque') return false;
    if (mv.special && typeOfSpecial(mv.id) === 'defesa') return false; // pegou com especial de defesa: normal
    const team = this.teams[pl.team], b = this.ball;
    const forca = +((pl.stats || pl.char.stats || {}).forca ?? 5);
    const max = Math.max(0, +(C.distanciaMax ?? 4)), min = Math.min(max, Math.max(0, +(C.distanciaMin ?? 0.5)));
    const dist = Math.max(min, Math.min(max, max - forca * +(C.reducaoPorPonto ?? 0.25)));
    // bola espirrada: cai em qualquer direção, a até "raio" m de quem tocou
    const r = Math.max(0.5, +(C.raio ?? 6)) * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
    const to = { x: Math.max(-14, Math.min(14, pl.x + Math.cos(a) * r)), z: Math.max(-8, Math.min(8, pl.z + Math.sin(a) * r)) };
    if (Math.abs(to.x) < 0.3) to.x = 0.3 * Math.sign(to.x || pl.side); // nunca em cima da rede
    const lo = +(C.alturaMin ?? 2), hi = Math.max(lo, +(C.alturaMax ?? 5));
    b.launchPath(b.pos, { to, model: 'balistica', apex: Math.max(b.pos.y + 0.3, rand(lo, hi)), launch: 0, bend: 0, pace: 'normal' }, {});
    if (this.lastTeam === pl.team) { team.touches++; this.touchedBy.push(pl); }
    else { team.touches = 1; this.touchedBy = [pl]; }
    this.lastTeam = pl.team;
    this.lastToucher = pl;
    this.passTo = this.partnerOf(pl);
    this.lastSpecial = null;
    for (const p of this.players) p.setBonus = null;
    // tentou com especial (de ataque): gasta a barra do mesmo jeito
    if (mv.special) pl.meter = Math.max(0, pl.meter - (pl.swing && pl.swing.cost != null ? pl.swing.cost : SPECIAL.max));
    if (mv.special && pl.state === 'air') pl.airSpecial = true;
    // para o fundo da própria quadra; 5.0: cambaleia tonto e depois fica parado de joelhos (tonto, s)
    pl.pushBack(dist, pl.side, +(C.tempo ?? 0.45), 'contra', Math.max(0, +(C.tonto ?? 0.6)));
    this.emit('callout', { text: C.aviso || 'ESPIRROU!', team: pl.team });
    this.emit('contraEspecial', { player: pl, dist, to });
    this.emit('hit', { player: pl, move: mv, speed: Math.hypot(b.vel.x, b.vel.y, b.vel.z), kind: pl.swing ? pl.swing.kind : null, tilt: null, touchNo });
    this.onPathChange();
    return true;
  }

  performHit(pl, mv, aim, touchNo) {
    const team = this.teams[pl.team];
    const b = this.ball;
    if (this.contraEspecial(pl, mv, touchNo)) return; // 5.0: especial de ataque sem especial de defesa
    // o que chegou: base da nota da ação
    const incoming = { speed: Math.hypot(b.vel.x, b.vel.y, b.vel.z), h: b.pos.y - pl.y, net: Math.abs(pl.x), ballY: b.pos.y, touchNo };
    // 3.0: a nota do toque anterior do MESMO TIME passa adiante (src/grade.js, GRADE_FLOW):
    // levantamento Ótimo = ataque mais rápido e certeiro; domínio Ruim = levantamento mais difícil
    const flow = GRADE_FLOW.bom; // 5.0: sem a dinâmica de boas/más abordagens (a nota não passa adiante)
    // 3.0: jogador humano — a precisão vem do tempo do aperto (bola entrando logo depois de soltar)
    const sw = pl.swing;
    const tm = !pl.ai && !this.tilt && sw && sw.kind === 'hit' ? timingMiss(sw.tContact ?? sw.t, P.swingWindow) : null;
    tune.miss = pl.mods.miss * flow.miss * (tm ? tm.mul : 1);
    const ctx = this.ctxFor(pl, aim, touchNo);
    ctx.err += flow.err;
    // 5.0: em toda partida a bola sai pelas regras da 5.0 (src/data/tilt.js): toque sem a regra vira X / B
    // (tiltFallback) e o golpe antigo não é mais calculado (os dados dele saíram de src/data/moves.js)
    //   O carrinho usa o carrinho de src/data/tilt.js (também quando o deslize até a bola acabou com o carrinho)
    const dive5 = this.tilt && (sw ? sw.kind === 'dive' : mv.id === 'carrinho') && !!TILT.data.carrinho;
    const tl5 = sw && sw.tilt ? sw.tilt : this.tilt && !dive5 && mv.id !== 'carrinho' ? this.tiltFallback(pl, touchNo) : null;
    if (sw && tl5) sw.tilt = tl5;
    const res = tl5 || dive5 ? { traj: { to: { x: pl.x - pl.side * 3, z: pl.z }, model: 'balistica', apex: 3, launch: 0, bend: 0, pace: 'normal' } } : mv.exec(ctx);
    tune.miss = MISS_DEFAULT;
    if (tl5) this.applyTilt(res, pl, tl5, touchNo);
    else if (dive5) this.applyTiltDive(res, pl);
    // Força, a nota anterior do time e o especial (mais rápido) encurtam o tempo no ar
    // 5.0: o especial sai mais rápido conforme o nível do botão (50% ou 100%; src/data/partida5.js)
    let speed = pl.mods.speed * flow.speed * (mv.special && !this.tilt ? SPECIAL_BOOST.speed : 1);
    // 5.0: força e precisão da parte da hitbox (applyTilt → res.forceMul)
    if (res.forceMul) speed *= res.forceMul;
    // 5.0: cada passe antes do ataque deixa a bola +25% mais precisa e mais forte (acumula: 2º toque +25%,
    // 3º toque +50%) — assim não compensa atacar sempre no 1º ou 2º toque (src/data/partida5.js, bonusPasse)
    const passes = Math.max(0, touchNo - 1);
    const attack = res.traj && res.traj.to && Math.sign(res.traj.to.x) === -pl.side;
    // 5.0: "levantada perfeita" (defesa especial do parceiro): soma ao bônus por passe
    const sb = pl.setBonus && pl.setBonus.team === pl.team ? pl.setBonus : null;
    for (const p of this.players) p.setBonus = null;
    let bonus = 1 + (attack && passes > 0 ? (+V5.bonusPasse || 0) * passes : 0) + (sb ? sb.bonus : 0);
    // 5.2: bônus acumulativo — o extra que este toque recebeu (B no ar, defesa especial) segue para o próximo
    // toque do time, até o ataque (src/data/partida5.js → bonusAcumula; false = vale só no toque seguinte)
    const extra = V5.bonusAcumula !== false && sb ? sb.bonus : 0;
    if (bonus > 1 && !res.toMate) {
      speed *= bonus;
      const c = res.aimC;
      if (c && res.traj && res.traj.to) res.traj.to = { x: c.x + (res.traj.to.x - c.x) / bonus, z: c.z + (res.traj.to.z - c.z) / bonus };
      this.emit('passBonus', { player: pl, bonus, passes, set: !!sb });
    }
    const rateMul = mv.special && this.tilt ? levelFx(pl.swing && pl.swing.slot).velocidade : 1;
    // CPU às vezes pega mal na bola: sai torta, curta, longa ou na rede.
    if (pl.ai && !res.toMate && Math.random() < this.paramsOf(pl).shank) {
      // mais comum sair longa ou pela lateral do que ir na rede
      const tr = res.traj;
      tr.to.x += -pl.side * rand(-0.3, 2.6);
      tr.to.z += (Math.random() < 0.5 ? -1 : 1) * rand(1.2, 3.2);
      tr.apex *= rand(0.85, 1.15);
      this.emit('shank', { player: pl });
    }
    if (!res.toMate) this.applyWeather(res.traj, pl); // a defesa especial vai direto no parceiro
    if (res.banana) this.emit('callout', { text: 'BANANA SHOT!', small: true, team: pl.team });
    // 3.0: todo especial é enganoso (a CPU demora mais para ler)
    this.ball.launchPath(this.ball.pos, res.traj, {
      deceptive: !!res.deceptive || !!mv.special, special: !!mv.special, color: mv.special ? pl.char.color : null, speed, rateMul, banana: !!res.banana,
    });
    if (this.lastTeam === pl.team) { team.touches++; this.touchedBy.push(pl); }
    else { team.touches = 1; this.touchedBy = [pl]; }
    this.lastTeam = pl.team;
    this.lastToucher = pl;
    this.passTo = ctx.partner; // quem deve receber (o alvo do passe deste toque)
    if (tm && tm.q < 0.12 && !mv.special) this.emit('callout', { text: 'NO TEMPO!', small: true, team: pl.team });
    if (mv.special) {
      // 5.0: o especial gasta o custo do nível dele (50% ou 100%)
      pl.meter = Math.max(0, pl.meter - (pl.swing && pl.swing.cost != null ? pl.swing.cost : SPECIAL.max));
      this.timeScale = 0.3;
      this.slowT = 0.55;
      this.emit('special', { player: pl, move: mv, tipo: typeOfSpecial(mv.id) || (mv.defense ? 'defesa' : 'ataque') }); // 5.0: o tipo escolhe o som (src/audio.js)
      if (res.toMate) {
        const L = (V5.defesaEspecial || {})[SLOTS[pl.swing && pl.swing.slot] ? SLOTS[pl.swing.slot].nivel : 100] || {};
        res.toMate.setBonus = { team: pl.team, bonus: +(L.bonus ?? 0.5) + extra, hitbox: +(L.hitbox ?? 1.3) };
        this.emit('callout', { text: 'LEVANTADA PERFEITA!', team: pl.team });
        this.emit('setBonus', { player: res.toMate, from: pl });
      }
    } else {
      // 5.0: todo toque (ataque ou defesa) enche o mesmo tanto, × Pique (src/data/partida5.js → barra.porToque)
      pl.meter = Math.min(SPECIAL.max, pl.meter + barraGanho('porToque', SPECIAL.perTouch) * pl.mods.meter);
      // 5.0: passe com B no ar: o próximo toque do time ganha + bonusPassePulo de precisão e força
      // (soma ao bônus por passe, como a levantada perfeita) e o extra que já vinha acumulado (5.2)
      const bp = (res.airPass ? +V5.bonusPassePulo || 0 : 0) + extra;
      if (bp > 0) {
        const mates = this.teamPlayers(pl.team).filter(p => p !== pl);
        for (const p of mates.length ? mates : [pl]) p.setBonus = { team: pl.team, bonus: bp, hitbox: 1, oculto: !!attack && !res.airPass }; // oculto: a bola vai passar a rede (só vale se o parceiro a pegar antes)
      }
      this.emit('callout', { text: mv.name, small: true, team: pl.team });
    }
    if (mv.fall) { pl.fallAfter = mv.fall; pl.fallCause = mv.special ? 'special' : null; }
    if (mv.special && pl.state === 'air') pl.airSpecial = true; // 5.0: incapacitado ao aterrissar (de joelhos)
    // 5.0: o próximo toque do adversário precisa ser especial de defesa se este foi especial de ataque
    this.lastSpecial = mv.special ? { team: pl.team, tipo: typeOfSpecial(mv.id) || (mv.defense ? 'defesa' : 'ataque') } : null;
    this.emit('hit', { player: pl, move: mv, speed: Math.hypot(this.ball.vel.x, this.ball.vel.y, this.ball.vel.z),
      kind: pl.swing ? pl.swing.kind : null, tilt: pl.swing && pl.swing.tilt ? { ...pl.swing.tilt, base: Math.atan2(0, -pl.side) } : null, touchNo });
    this.onPathChange();
  }

  // 4.0: clima — chuva espalha o destino (área maior), vento desvia a direção (−18° a +18°),
  // sol forte gasta o Pique de quem toca (o protetor solar anula)
  applyWeather(traj, pl) {
    if (!this.weather.length || !traj || !traj.to) return;
    const b = this.ball.pos, to = traj.to;
    if (this.weather.includes('vento')) {
      const a = rand(-1, 1) * WEATHER_FX.windDeg * Math.PI / 180, dx = to.x - b.x, dz = to.z - b.z;
      let x = b.x + dx * Math.cos(a) - dz * Math.sin(a);
      if (Math.sign(x) !== Math.sign(to.x) && Math.abs(to.x) > 0.3) x = 0.3 * Math.sign(to.x); // não troca de lado da rede
      traj.to = { x, z: b.z + dx * Math.sin(a) + dz * Math.cos(a) };
    }
    if (this.weather.includes('chuva')) {
      const r = WEATHER_FX.rainScatter * Math.sqrt(Math.random()), t = Math.random() * Math.PI * 2;
      const x = traj.to.x + Math.cos(t) * r;
      traj.to = { x: Math.sign(x) === Math.sign(traj.to.x) ? x : traj.to.x, z: traj.to.z + Math.sin(t) * r };
    }
    if (this.weather.includes('sol') && pl && pl.cond && !pl.cond.sunblock && !pl.cond.immune) {
      pl.cond.sunLoss = Math.min(WEATHER_FX.sunMax, (pl.cond.sunLoss || 0) + WEATHER_FX.sunPique * (pl.cond.visor ? WEATHER_FX.visor : 1));
      refreshMods(pl);
    }
  }

  // 4.0: pausa (tempo técnico) do time: usa um consumível liberado em um atleta do time
  useTimeout(ti, pl, id) {
    const t = this.teams[ti];
    if (!t || t.timeouts <= 0 || !this.consumables.includes(id) || !pl || pl.team !== ti) return null;
    t.timeouts--;
    const text = consume(pl, id);
    this.emit('consume', { player: pl, item: id, text });
    return text;
  }

  // 5.0: pausa técnica da troca de lado — os atletas do time escolhem (no máximo 1 cada); devolve os textos
  consumePicks(picks) {
    const out = [];
    for (const { pl, id } of picks) {
      if (!id || !this.consumables.includes(id) || !pl) continue;
      const text = consume(pl, id);
      this.emit('consume', { player: pl, item: id, text });
      out.push(`${pl.char.name}: ${CONSUMABLES[id] ? CONSUMABLES[id].name : id}`);
    }
    return out;
  }
  // 5.0: na mesma pausa, cada atleta da CPU (dos dois times) pega um consumível ao acaso — 30% de chance de nada
  cpuConsume(team = null) {
    const out = [];
    for (const pl of this.players) {
      if (team !== null && pl.team !== team) continue; // 5.0: tempo técnico de uma dupla só
      if (!pl.ai || !this.consumables.length || Math.random() < 0.3) continue;
      const id = this.consumables[Math.floor(Math.random() * this.consumables.length)];
      const text = consume(pl, id);
      this.emit('consume', { player: pl, item: id, text });
      out.push(`${pl.char.name} (CPU): ${CONSUMABLES[id] ? CONSUMABLES[id].name : id}`);
    }
    return out;
  }
  // (antigo) pausa técnica pelo menu — cada atleta escolhido usa no máximo 1 consumível; depois, cada atleta da CPU
  // (dos dois times) consome um ao acaso, com 30% de chance de não pegar nada. Devolve os textos.
  useTimeoutPicks(ti, picks) {
    const t = this.teams[ti];
    if (!t || t.timeouts <= 0) return null;
    t.timeouts--;
    const out = [];
    for (const { pl, id } of picks) {
      if (!id || !this.consumables.includes(id) || !pl || pl.team !== ti) continue;
      const text = consume(pl, id);
      this.emit('consume', { player: pl, item: id, text });
      out.push(`${pl.char.name}: ${CONSUMABLES[id] ? CONSUMABLES[id].name : id}`);
    }
    const done = new Set(picks.map(p => p.pl));
    for (const pl of this.players) {
      if (!pl.ai || done.has(pl) || !this.consumables.length) continue;
      if (Math.random() < 0.3) continue; // 30%: a CPU não consome nada
      const id = this.consumables[Math.floor(Math.random() * this.consumables.length)];
      const text = consume(pl, id);
      this.emit('consume', { player: pl, item: id, text });
      out.push(`${pl.char.name} (CPU): ${CONSUMABLES[id] ? CONSUMABLES[id].name : id}`);
    }
    return out;
  }

  // Efeito da nota da ação (o Pique define o quanto pesa).
  applyGrade(pl, grade) {
    const sev = pl.mods.severity;
    if (grade === 'pior') pl.knockDown(1.0 * sev);
    else if (grade === 'ruim') pl.pushBack(1.0 * sev);
    // (3.0: o bônus do Ótimo vai para o próximo toque do time — team.flowGrade em performHit)
    this.emit('grade', { player: pl, grade });
  }

  // Troca de controle: quando a bola vem para o nosso lado, o jogador controla
  // quem vai receber; depois de um toque nosso, o controle passa para o parceiro.
  onPathChange() {
    this.coverRoll = [Math.random(), Math.random()];
    for (const t of this.teams) {
      if (!t.human || t.pilot !== 'switch') continue;
      const c = this.ball.contactPoint(1.1, t.side);
      if (!c) continue;
      const tps = this.teamPlayers(t.id);
      const prev = this.control[t.id];
      if (this.lastToucher && this.lastToucher.team === t.id) this.control[t.id] = this.receiverAfter(this.lastToucher).idx;
      else this.control[t.id] = this.coverOf(t.id, c).idx;
      if (prev !== this.control[t.id]) {
        tps[prev].hold = null;
        tps[prev].telegraph = null;
        this.emit('switch', { player: tps[this.control[t.id]] });
      }
    }
    for (const ti of this.cpuTeams) cpuPlan(this, ti);
  }

  onLand() {
    const b = this.ball.pos;
    const inside = Math.abs(b.x) <= COURT.halfLen + 0.05 && Math.abs(b.z) <= COURT.halfWid + 0.05;
    let loser, reason;
    if (inside) {
      loser = this.teamBySide(b.x < 0 ? -1 : 1);
      reason = this.ball.netHit && loser === this.lastTeam ? 'NA REDE!' : 'PONTO!';
    } else {
      loser = this.lastTeam ?? this.servingTeam;
      reason = 'FORA!';
    }
    this.emit('land', { x: b.x, z: b.z, inside });
    this.awardPoint(1 - loser, reason);
  }

  fault(team, reason) { this.awardPoint(1 - team, reason); }

  awardPoint(w, reason) {
    this.cancelTilt(); // 5.2: a bola caiu durante a mira em câmera lenta
    const t = this.teams[w];
    if (this.drain) {
      const sun = this.weather.includes('sol');
      for (const p of this.players) {
        if (p.cond.immune) continue;
        p.cond.fome = Math.min(100, p.cond.fome + MATCH_DRAIN.fome);
        p.cond.sede = Math.min(100, p.cond.sede + MATCH_DRAIN.sede + (sun && !p.cond.sunblock ? MATCH_DRAIN.sunSede : 0));
        refreshMods(p);
      }
    }
    if (this.practice) {
      // treino (tutorial): sem placar; quem saca é sempre o time da CPU
      this.nextServe = this.teams[0].human ? 1 : 0;
      this.state = 'point'; this.timer = 0; this.ball.kill(); this.cpu.plans = [null, null];
      this.players.forEach(p => { p.hold = null; p.telegraph = null; });
      this.emit('point', { winner: w, reason, practice: true });
      this.pendingSwap = false;
      return;
    }
    t.score++;
    // 5.0: barra por ponto ganho (barra.porPonto; 0 = desligado, senão quem só ataca enche mais rápido)
    for (const p of this.teamPlayers(w)) p.meter = Math.min(SPECIAL.max, p.meter + barraGanho('porPonto', SPECIAL.perPoint) * p.mods.meter);
    if (this.servingTeam !== w) t.serverIdx = (t.serverIdx + 1) % this.size; // rodízio de saque ao recuperar o saque
    this.nextServe = w;
    this.state = 'point';
    this.timer = 0;
    this.ball.kill();
    this.cpu.plans = [null, null];
    this.players.forEach(p => { p.hold = null; p.telegraph = null; p.mood = p.team === w ? 'happy' : 'sad'; });
    this.emit('point', { winner: w, reason });
    const a = this.teams[0].score, b = this.teams[1].score;
    if ((a >= this.pointsToWin || b >= this.pointsToWin) && Math.abs(a - b) >= 2) {
      this.setsWon[w]++;
      this.setHistory.push([a, b]);
      if (this.setsWon[w] >= Math.ceil(this.setPoints.length / 2)) {
        this.state = 'over';
        this.winner = w;
        this.emit('over', { winner: w });
        return;
      }
      // 5.0: fim de set (melhor de 3) — o jogo espera o intervalo e o próximo sorteio / escolha
      this.state = 'setover';
      this.emit('setOver', { winner: w, setNo: this.setNo, score: [a, b], setsWon: [...this.setsWon] });
      return;
    }
    // Regra oficial: a cada 6 pontos disputados (somando as duas duplas), troca de lado
    // (5.0: no set decisivo de 15 pontos, a cada 5)
    this.pendingSwap = (a + b) % this.swapEvery === 0;
  }

  stepPoint(dt) {
    this.timer += dt;
    this.ball.step(dt);
    for (const pl of this.players) pl.update(dt, null);
    if (this.state !== 'point') return;
    if (this.pendingSwap && this.timer > 1.6) {
      this.pendingSwap = false;
      this.swapping = true;
      this.emit('swap');
    }
    if (this.timer > (this.swapping ? 3.4 : 2.0)) {
      this.players.forEach(p => { p.mood = null; });
      if (this.swapping) { this.swapping = false; this.swapSides(); }
      this.resetRally(this.nextServe);
    }
  }

  swapSides() {
    for (const t of this.teams) t.side *= -1;
    for (const p of this.players) { p.side *= -1; p.facing = -p.side; }
  }
}
