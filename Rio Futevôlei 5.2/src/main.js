import * as THREE from 'three';
import { DT, TRAINING, SLOW_STEPS } from './config.js';
import { Keyboard, Port, padProfile, seats, sourceOf, menuSource, styleOf, seatedPlayers, padKind } from './input.js';
import { JoinScreen } from './ui/joinUI.js';
import { Match } from './match.js';
import { buildCopacabana } from './scene/copacabana.js';
import { Renderer } from './render.js';
import { Hud } from './hud.js';
import { Sfx } from './audio.js';
import { Music, Radio } from './music.js';
import { CHARACTERS } from './art/characters.js';
import { settings, saveSettings, exhPausaPontos, fundoPausaNivel } from './ui/settings.js';
import { SelectScreen } from './ui/select.js';
import { PenPost, brushFrag, collageFrag, collageUniforms } from './scene/penPost.js';
import COLAGEM from './data/colagem.js';
import { CreatorScreen } from './ui/creator.js';
import './art/custom.js'; // registra os atletas criados antes de qualquer tela
import { listenEditor } from './engine/liveEdit.js';
import { buildWeather } from './scene/weather.js';
import { buildBeachLife } from './scene/beachLife.js';
import { Torcida } from './scene/torcida.js';
import { weatherOf, WEATHER, consume, CONSUMABLE_IDS } from './condition.js';
import { Tutorial } from './tutorial.js';
import { installSorteioUI } from './ui/sorteioUI.js';
// 5.2: Modo História, Campeonato e teaser só existem no jogo completo. O que está entre <completo> e </completo>, ou em
// linha terminada em @completo, sai do pacote do Modo Evento, e as linhas @evento entram no lugar
// (tools/build-itch-evento.ps1)
// <completo>
import { StoryMode } from './story/story.js';
import { newSave, readSave, writeSave } from './story/save.js';
import { installCampUI, campDuplaPlayers, campCfgOut } from './ui/campUI.js';
import { loadCamp, saveCamp, newTournament, nextMatch, recordResult, finish as campFinish, formatOf, PHASE_NAME, CAMP, teamName, isHuman, playersOf, humanTeams, levelOf, simulate as campSimulate, advance as campAdvanceT, recordWatched, simulateStage, campAthletes } from './camp.js';
// </completo>
import { menuHoldTime, normalizeSpecials, drawSpecials, V5 } from './v5.js';
import { instalaTextos } from './textos.js';
import { EVENTO, EV, atletasEvento, cameraEvento } from './evento.js';
import { CameraRig } from './engine/camera.js';
import { MOBILE, TouchControls, TouchEditor, touchEndFrame } from './touch.js'; // 5.0 Celular
import { Banco, bancoLigado, cenaVisivel } from './banco.js'; // 5.2: pausa técnica no guarda-sol

instalaTextos(); // 5.0: textos editados no editor de textos (src/data/textos.js) trocam os originais na tela

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true }); // 5.2: stencil para o filtro creme da pausa no guarda-sol
// 5.2: modo leve do executável do Evento (endereço com ?leve, ligado pelo executável; F8 lá liga e desliga):
// resolução da tela, do efeito e direções do recorte em src/data/colagem.js → desempenho.executavel
const LEVE = new URLSearchParams(location.search).has('leve');
const LEVE_CFG = (COLAGEM.desempenho || {}).executavel || {};
renderer.setPixelRatio(Math.min(devicePixelRatio, 2, LEVE ? Math.max(0.5, Math.min(2, +(LEVE_CFG.resolucaoTela ?? 1) || 1)) : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 1200); // posição: engine/camera.js

const arena = buildCopacabana(scene);
const banco = new Banco(arena); // 5.2: pausa técnica no guarda-sol (src/banco.js)
let arenaAtual = 'copacabana';
const weatherFx = buildWeather(scene); // chuva, sol forte e vento na arena
const beachLife = buildBeachLife(scene); // siri, gaivota, vendedor... passando de vez em quando
const view = new Renderer(scene, camera);
const penPost = new PenPost(renderer);
const brushPost = new PenPost(renderer, brushFrag);
const collagePost = new PenPost(renderer, collageFrag, collageUniforms(COLAGEM));
collagePost.mat.uniforms.tDepth = { value: collagePost.target.depthTexture }; // céu = fundo da profundidade (mosaico)
// 5.0 desempenho (celular / tablet): efeito do cenário numa resolução menor (ampliado na tela; atletas nítidos) e o
// recorte de papel da Colagem procurando menos direções (src/data/colagem.js → desempenho.celular; editor de visual)
if (MOBILE || LEVE) {
  const C = LEVE ? { resolucaoEfeito: 0.75, direcoesRecorte: 6, ...LEVE_CFG } : (COLAGEM.desempenho || {}).celular || {}; // 5.2: modo leve do executável
  const res = Math.max(0.5, Math.min(2, +(C.resolucaoEfeito ?? 1) || 1));
  for (const p of [penPost, brushPost, collagePost]) p.efeito = res;
  collagePost.mat.uniforms.uCutN.value = Math.max(4, Math.min(12, Math.round(C.direcoesRecorte ?? 6)));
}

// Estilo artístico: 'caneta' e 'pincel' passam o cenário por um efeito de desenho à mão.
function applyArtStyle() {
  document.body.classList.toggle('art-caneta', settings.art === 'caneta');
  document.body.classList.toggle('art-pincel', settings.art === 'pincel');
  document.body.classList.toggle('art-colagem', settings.art === 'colagem');
}
applyArtStyle();
const hud = new Hud();
// golpes gravados no editor de golpes entram na hora, mesmo no meio da partida
listenEditor(() => hud.toast('Golpes atualizados pelo editor'));
const sfx = new Sfx();
const music = new Music(); // 5.0: música dos menus (tema toda vez que o jogo abre), até a tela Versus / a partida começar
// 5.2: masters do jogador (Configurações → Áudio)
const radio = new Radio(); // 5.2: rádio das partidas (músicas sorteadas uma depois da outra durante a partida)
let pausaTec = false; // 5.2: a pausa técnica está aberta (ida ao banco, tela, tempo técnico)? — música dos menus na pausa técnica
const aplicaAudio = () => { const m = Object.fromEntries(Object.entries(settings.audio).map(([k, v]) => [k, v / 10])); sfx.setMasters(m); music.setMasters(m); radio.setMasters(m); };
aplicaAudio();
music.boot();
const select = new SelectScreen(document.getElementById('hud'));
const creator = new CreatorScreen(document.getElementById('hud'));

// Entrada: porta de menu (aceita tudo) + uma porta por jogador.
const keyboard = new Keyboard();
// 5.0: os menus aceitam só os dispositivos dos jogadores (tela Jogadores, src/ui/joinUI.js)
const menuPort = new Port(keyboard, menuSource());
const joinScreen = new JoinScreen(document.getElementById('hud'), keyboard);
let ports = {};
// 5.0 Celular: direcional, 6 botões em arco, pausa e formação na tela (src/touch.js) e o editor deles
const touch = MOBILE ? new TouchControls() : null;
const touchEd = touch ? new TouchEditor(touch) : null;
const seatTouch = () => { if (MOBILE && !seatedPlayers().length) seats[1] = { kind: 'touch' }; };

const DEBUG_DEMO = new URLSearchParams(location.search).has('demo');
// 5.0 Modo Evento: a partida de fundo também só com os atletas do evento
const EV_ATL = atletasEvento();
const DEFAULT_TEAMS = EVENTO && EV_ATL.length >= 4 ? [[EV_ATL[0], EV_ATL[2]], [EV_ATL[1], EV_ATL[3]]] : [['giulia', 'zefa'], ['tubarao', 'nando']];
if (EVENTO) document.title = 'Rio Futevôlei · ' + (EV.nome || 'Modo Evento');

let match;
let game = { mode: 'solo', teams: DEFAULT_TEAMS }; // última partida configurada
let tutorial = null;  // Tutorial em andamento (src/tutorial.js)
let storyCb = null;   // Modo História: partida da história em andamento → o que fazer no fim // @completo
let storyOverT = 0;   // espera depois do último ponto antes de voltar ao roteiro // @completo
let mode = 'menu';    // menu | play | paused
let slowIdx = 0;      // treino: câmera lenta, índice em SLOW_STEPS (só com TRAINING ligado)
const slowFactor = () => SLOW_STEPS[slowIdx];
const tutFactor = () => (tutorial ? tutorial.timeFactor : 1); // 5.0 Tutorial: fim da lição desacelera até parar

// levels: nível de cada atleta da CPU, escolhido no cartão dele na seleção ({ time: [nível por atleta] })
// opts: regras da 4.0 passadas à Match (tiltSpecials, pointsToWin, weather, drain, timeouts,
//   consumables, practice). Toda partida usa as mecânicas do antigo Modo Tilt (src/tilt.js).
// 5.2 (20/12): o "Controle" das Configurações (A dupla toda / Só o meu atleta) vale para todos os jogadores (J1 a J4)
// e todos os controles. Antes só o J1 seguia a opção: o J2 lia settings.control2 (sem opção no menu, sempre "a dupla
// toda") e o J3/J4 sozinho num lado não tinha valor nenhum (também "a dupla toda") — o controle dele pegava a dupla.
const controlTodos = (v = settings.control1) => ({ 1: v, 2: v, 3: v, 4: v });
function newMatch(matchMode, teamIds, levels = {}, opts = {}) {
  // a partida de fundo do menu usa o nível 6 para todos
  const level = 6;
  // o que cada jogador controla (time inteiro ou só o 1º atleta escolhido), escolhido antes da seleção
  const control = controlTodos();
  match = new Match(teamIds.map(t => t.map(id => CHARACTERS[id])), { mode: matchMode, level, control, levels, tilt: true, ctrl: { ...settings.ctrlModes }, ...opts, tiltSpecials: opts.tiltSpecials || {} });
  hud.match = match;
  weatherFx.set(match.weather);
  sfx.clima(match.weather, !match.demo); // 5.2: som de cada clima em looping enquanto ele está ativo, e o ambiente/burburinho de toda partida (editor de sons → Clima)
  arena.setHood(opts.arena || 'copacabana'); // paisagem do bairro da partida
  pausaTec = false; // 5.2
  arenaAtual = opts.arena || 'copacabana'; banco.limpa(); hud.naPraia = false; view.cremePausa(0); // 5.2: banco da pausa técnica sai da areia
  CameraRig.ajuste = cameraEvento(opts.arena || 'copacabana'); // 5.0 Modo Evento: câmera própria da arena (Urca 2)
  Torcida.limiteEsq = arena.limiteEsq; // 5.0 Urca 2: quem anda no fundo volta antes da mureta do lado esquerdo
  beachLife.setArena(opts.arena || 'copacabana'); // 5.0: rotas dos seres da praia por arena (src/data/praia.js; Urca 2 tem as dela)
  arena.ads.reshuffle(); // cada partida tem só 5 marcas, sorteadas agora
  view.bind(match);
  // 5.0: cara ou coroa antes da partida (não na partida de fundo nem no treino)
  pendingToss = !match.demo && !match.practice && !opts.noToss ? 'match' : null;
  setBreakT = 0; campOverT = 0; // @completo
  if (!pendingToss) match.begin();
}
let pendingToss = null;
let setBreakT = 0, campOverT = 0; // @completo
// 5.0: cara ou coroa (início da partida e set decisivo) ou a escolha de quem perdeu o sorteio (2º set)
function startToss(kind) {
  mode = 'paused';
  hud.startToss(match, kind, (first, side0) => {
    mode = 'play';
    if (kind === 'match') match.begin(first, side0); else match.nextSet(first, side0);
    hud.toast(kind === 'match' ? `${match.teams[first].name} começa sacando` : `${match.setNo + 1}º SET · ATÉ ${match.pointsToWin} PONTOS · ${match.teams[first].name} saca`, 3);
  });
}

// Monta as portas dos jogadores conforme o modo e o dispositivo de cada um.
// 5.0: modo da partida pelos jogadores de cada lado (multi / Campeonato): dois lados com gente = versus
const sidesMode = sd => (sd[0].length && sd[1].length ? 'versus' : sd[0].length > 1 || sd[1].length > 1 ? 'coop' : 'solo');
// 5.0: cada jogador (1 a 4) só com o dispositivo dele; o teclado é um dispositivo à parte (não substitui o controle)
function setupPorts() {
  ports = {};
  for (const n of seatedPlayers()) ports[n] = new Port(keyboard, sourceOf(n));
  menuPort.source = menuSource();
  // o direcional é relativo à tela: a câmera diz para onde "cima/direita" apontam na quadra
  for (const p of Object.values(ports)) p.view = (x, z) => view.rig.toWorld(x, z);
  // 5.0: nenhum toque passa de uma tela para a outra — a porta nova lê na hora o que já está apertado e descarta
  // (senão o botão que apertou o Pronto! continuava apertado e valia como toque na tela seguinte: escolhia a Giulia)
  menuPort.poll(); for (const p of Object.values(ports)) p.poll();
  menuPort.consume(); for (const p of Object.values(ports)) p.consume();
  // ícones: teclado, Xbox ou PlayStation pelo nome do controle (desconhecido: o estilo das Configurações)
  const fb = settings.p1 === 'xbox' ? 'xbox' : 'ps';
  const styles = { 1: styleOf(1, fb), 2: styleOf(2, fb), 3: styleOf(3, fb), 4: styleOf(4, fb) };
  hud.setStyles(styles);
  return styles;
}
// 5.0: tela Jogadores (antes do menu inicial e em Configurações → Controles → Jogadores e controles)
let joinBack = null;
function openJoin(from = 'boot') {
  joinBack = { mode, stack: hud.stack ? [...hud.stack] : null };
  hud.close();
  mode = 'join';
  joinScreen.open({
    from, sfx,
    onDone: () => {
      seatTouch(); // 5.0 Celular: sem ninguém na tela Jogadores, o J1 volta para o toque
      setupPorts();
      // o botão que fechou a tela continua apertado: não vale como toque no menu
      menuPort.poll(); for (const p of Object.values(ports)) p.poll();
      consumeAll();
      const b = joinBack; joinBack = null;
      if (from === 'boot' || !b.stack) { mode = 'menu'; hud.open('title'); return; }
      mode = b.mode === 'join' ? 'menu' : b.mode;
      hud.stack = b.stack; hud.idx = 0; hud.render();
    },
  });
}
hud.playersText = () => { const ns = seatedPlayers(); return ns.length ? ns.map(n => 'J' + n + ': ' + (seats[n].kind === 'kb' ? 'teclado' : seats[n].kind === 'touch' ? 'toque na tela' : padKind(seats[n].id) === 'xbox' ? 'controle Xbox' : padKind(seats[n].id) === 'ps' ? 'controle PlayStation' : 'controle')).join(' · ') : 'ninguém'; };

function showTitle() {
  newMatch('demo', DEFAULT_TEAMS); // no fundo, a CPU joga contra ela mesma
  mode = 'menu';
  slowIdx = 0;
  hud.setSlow(1);
  setupPorts();
  hud.open('title');
}

installSorteioUI(hud); // 5.2: cara ou coroa
if (!EVENTO) installCampUI(hud); // @completo
// 5.0: cara ou coroa — lado da quadra (-1 / 1) → lado da tela (-1 esquerda / 1 direita)
hud.sideOnScreen = s => view.rig.screenSide(s, 0) || s;
hud.actions = {
  // seleção de atletas (cada jogador com o seu controle) → VS → partida
  select(matchMode, variant = null) {
    sfx.unlock();
    const styles = setupPorts(matchMode);
    mode = 'select';
    select.open({
      mode: matchMode, size: settings.teamSize, control: controlTodos(), ports, styles, sfx,
      tilt: true, // cada atleta escolhe o especial de ataque e o de defesa
      // 5.0 Exibição: nível único da CPU (tela Partida) ou um por atleta (Mais opções)
      cpuLevel: variant === 'exh' && !settings.cpuPerAthlete ? settings.cpuLevel : null,
      onDone: (teams, levels, tiltSpecials, sides) => hud.actions.start(matchMode, teams, levels, variant, tiltSpecials, sides),
      onCancel: () => { setupPorts('solo'); mode = 'menu'; hud.open('title'); if (variant === 'exh') { hud.push('play'); hud.variant = 'exh'; hud.push('exh'); } },
    });
  },
  // sides (5.0 multi, 3 ou 4 jogadores): { 0: [jogadores], 1: [...] } escolhidos na seleção
  start(matchMode, teamIds, levels = {}, variant = null, tiltSpecials = null, sides = null) {
    sfx.unlock();
    document.getElementById('hud').classList.remove('story-on'); // @completo
    if (sides) matchMode = sidesMode(sides);
    game = { mode: DEBUG_DEMO ? 'demo' : matchMode, teams: teamIds, levels, variant, tiltSpecials, sides };
    // Modo Exibição: pontos, clima (o aleatório é sorteado a cada partida) e consumíveis das pausas
    const exh = variant === 'exh' ? { arena: settings.exhArena, pointsToWin: settings.exhPoints, swaps: [exhPausaPontos()], weather: weatherOf(settings.exhWeather), drain: true, timeouts: 2, consumables: settings.exhItems.filter(k => CONSUMABLE_IDS.includes(k)) } : {};
    newMatch(game.mode, game.teams, game.levels, { tiltSpecials, ...exh, ...(sides ? { sides } : {}) });
    match.tossAuto = variant === 'exh' && settings.exhToss !== 'completo'; // 5.0: Exibição — sorteio automático (Mais opções)
    setupPorts();
    mode = 'play';
    {
      const [a, b, c, d] = ['A', 'B', 'C', 'D'].map(k => hud.ico(k));
      const wx = match.weather.length ? ` · CLIMA: ${match.weather.map(k => WEATHER[k].icon + ' ' + WEATHER[k].name).join(' e ')}` : '';
      const [lb, rb, lt, rt, sel] = ['L', 'R', 'L2', 'R2', 'sel'].map(k => hud.ico(k));
      hud.toast(`ATÉ ${match.pointsToWin} PONTOS${wx} · segure ${a} ataque ou ${b} defesa: a parte da hitbox (pé, tronco, cabeça) escolhe o golpe · a bola na hitbox para o tempo · o direcional aponta · solte para bater · ${c} pulo · ${d} carrinho · especiais: ${lb} ataque / ${rb} defesa (50% ou 100% pela barra) · ${lt} / ${rt} trocam o especial · ${sel} formação`, 9);
    }
  },
  // Tutorial: lições com o Treinador Moacir, sem placar (onEnd: Modo História). Cada lição começa numa
  // partida de treino nova: 1 contra 1 ou, nas lições em dupla, com a Zefa de parceira (CPU)
  tutorial(onEnd = null, who = 'giulia') {
    sfx.unlock();
    const mate = who.startsWith('zefa') ? 'giulia' : 'zefa';
    const makeMatch = duo => {
      game = duo ? { mode: 'solo', teams: [[who, mate], ['treinador', 'pipoca']], levels: { 1: [3, 3] } } : { mode: 'solo', teams: [[who], ['treinador']], levels: { 1: [3] } };
      newMatch('solo', game.teams, game.levels, { practice: true, control: controlTodos('own') });
      return match;
    };
    setupPorts();
    mode = 'play';
    tutorial = new Tutorial(hud, makeMatch, () => { tutorial = null; if (onEnd) onEnd(); else showTitle(); });
    tutorial.onEnd2 = onEnd;
  },
  // <completo>
  // Modo História: jogo novo (cfg: players, difficulty, slot) ou salvo
  storyNew(cfg) { const sv = newSave(cfg.slot, cfg.players, cfg.difficulty); writeSave(sv); enterStory(sv); },
  storyLoad(slot) { const sv = readSave(slot); if (sv) enterStory(sv); else hud.open('title'); },
  // </completo>
  skipStep() { if (tutorial) tutorial.skip(); setupPorts(); mode = 'play'; },
  again() { this.start(game.mode, game.teams, game.levels, game.variant, game.tiltSpecials, game.sides); },
  resume() {
    setupPorts();
    pausaTec = false; // 5.2: fim da pausa técnica (Pronto!): a música dos menus some e a rádio volta
    // 5.2: pausa técnica no guarda-sol — no Pronto!, levantam e andam até o lado novo antes de o jogo seguir
    if (banco.fase === 'sentado') { hud.naPraia = false; view.cremePausa(0); mode = 'banco'; banco.volta(() => { mode = 'play'; }); return; }
    mode = 'play';
  },
  quit() {
    // história: sair do tutorial segue o roteiro; desistir da partida conta como derrota
    if (tutorial) { const back = tutorial.onEnd2; tutorial.close(); tutorial = null; if (back) { back(); return; } }
    if (storyCb) { finishStoryMatch(false); return; } // @completo
    showTitle();
  },
  // criador de atleta (id = null para um novo)
  create(id) {
    sfx.unlock();
    mode = 'creator';
    creator.open({
      id, sfx,
      onClose: () => { mode = 'menu'; hud.open('title'); hud.push('athletes'); hud.push('creators'); },
    });
  },
  // <completo>
  // ================= 5.0 Modo Campeonato =================
  campNew(cfg) { const c = loadCamp(); c.cur = newTournament(cfg); saveCamp(c); this.campTable(); },
  // 5.0: atletas de cada dupla de jogadores na tela de seleção normal (uma dupla por vez); depois a chave
  campPick(cfg, d = 0) {
    sfx.unlock();
    const styles = setupPorts(), ps = campDuplaPlayers(cfg)[d];
    hud.close();
    mode = 'select';
    select.open({
      mode: 'camp', size: 2, control: controlTodos(), ports, styles, sfx, tilt: true,
      camp: { players: ps, allowed: campAthletes(), taken: cfg.ids.filter((_, i) => i < d).flat(),
        label: `Campeonato · ${cfg.nd > 1 ? `Dupla ${d + 1} de ${cfg.nd} · ` : ''}${ps.map(n => 'J' + n).join(' e ')}` },
      onDone: ids => {
        cfg.ids[d] = ids;
        if (d < cfg.nd - 1) { this.campPick(cfg, d + 1); return; }
        settings.campDuplas = cfg.ids.map(x => [...x]); settings.campDupla = [...cfg.ids[0]]; saveSettings();
        this.campNew(campCfgOut(cfg));
      },
      onCancel: () => { setupPorts(); mode = 'menu'; hud.camp = loadCamp(); hud.open('title'); hud.push('play'); hud.push('camp'); hud.push('camp-new'); },
    });
  },
  // 5.0: assistir uma partida só da CPU (Start resume: o resto é simulado a partir do placar)
  campWatch(id) {
    sfx.unlock();
    const c = loadCamp(), T = c.cur, m = T && T.matches.find(x => x.id === id);
    if (!m || m.winner !== null) { this.campTable(); return; }
    const C = CAMP(), f = formatOf(m.phase, T.pontos), A = T.teams[m.a], B = T.teams[m.b];
    const la = levelOf(T, m.a, m.phase), lb = levelOf(T, m.b, m.phase);
    game = { mode: 'solo', teams: [A.ids, B.ids], levels: { 0: [la, la], 1: [lb, lb] }, camp: true };
    newMatch('solo', game.teams, game.levels, { arena: C.arena || 'copacabana', weather: weatherOf(C.clima || 'aleatorio'), drain: true, sides: { 0: [], 1: [] },
      consumables: [...CONSUMABLE_IDS], tempos: +(C.temposTecnicos ?? 1), sets: f.sets, swaps: f.swaps, camp: { id: m.id, flipped: false, phase: m.phase, watch: true } });
    setupPorts();
    mode = 'play';
    hud.toast(`ASSISTINDO · ${PHASE_NAME[m.phase].toUpperCase()} · ${f.sets.length > 1 ? 'MELHOR DE 3 SETS' : 'SET ÚNICO DE ' + f.sets[0]} · ${hud.ico('start')} resume a partida`, 5);
  },
  // 5.0: avança a chave (as partidas da CPU não assistidas são simuladas)
  campAdvance() {
    const c = loadCamp(), T = c.cur;
    if (T && !T.done) { simulateStage(T); if (T.done) campFinish(c); saveCamp(c); }
    this.campTable();
  },
  campTable() {
    if (!match.demo) newMatch('demo', DEFAULT_TEAMS);
    hud.camp = loadCamp(); setupPorts(); mode = 'menu'; hud.open('camp-table');
  },
  campPlay() {
    sfx.unlock();
    const c = loadCamp(), T = c.cur, nm = T && nextMatch(T);
    if (!nm) { this.campTable(); return; }
    // o time 0 da partida é uma dupla de jogadores (5.0: duas duplas de jogadores = humano contra humano)
    const C = CAMP(), flipped = !isHuman(T, nm.a);
    const us = T.teams[flipped ? nm.b : nm.a], them = T.teams[flipped ? nm.a : nm.b];
    const f = formatOf(nm.phase, T.pontos);
    // 5.0: cada jogador fica com os especiais do seu atleta; o parceiro e a dupla da CPU, sorteados (cada um com os seus)
    const sp = t => {
      const nh = t.human ? playersOf(T, t.id).length : 0, out = [];
      t.ids.forEach((id, k) => { out[k] = k < nh ? normalizeSpecials((settings.lastSpecials && settings.lastSpecials[id]) || {}, CHARACTERS[id] && CHARACTERS[id].special) : drawSpecials(out); });
      return out;
    };
    const tiltSpecials = { 0: sp(us), 1: sp(them) };
    const sides = { 0: playersOf(T, us.id), 1: them.human ? playersOf(T, them.id) : [] };
    const mm = sidesMode(sides);
    const lu = levelOf(T, us.id, nm.phase), lt = levelOf(T, them.id, nm.phase);
    game = { mode: mm, teams: [us.ids, them.ids], levels: { 0: [lu, lu], 1: [lt, lt] }, camp: true };
    newMatch(mm, game.teams, game.levels, { tiltSpecials, arena: C.arena || 'copacabana', weather: weatherOf(C.clima || 'aleatorio'), drain: true, sides,
      consumables: [...CONSUMABLE_IDS], tempos: +(C.temposTecnicos ?? 1), sets: f.sets, swaps: f.swaps, camp: { id: nm.id, flipped, phase: nm.phase } });
    setupPorts();
    mode = 'play';
    const wx = match.weather.length ? ` · CLIMA: ${match.weather.map(k => WEATHER[k].icon + ' ' + WEATHER[k].name).join(' e ')}` : '';
    hud.toast(`${PHASE_NAME[nm.phase].toUpperCase()}${nm.round ? ' · RODADA ' + nm.round : ''} · ${f.sets.length > 1 ? 'MELHOR DE 3 SETS (' + f.sets.join(', ') + ')' : 'SET ÚNICO DE ' + f.sets[0]}${wx}`, 5);
  },
  // tempo técnico oficial pedido pelo jogador (menu de pausa, com a bola parada)
  campTempo(ti = 0) {
    if (!match.camp || !match.useTempo(ti)) { hud.close(); this.resume(); return; }
    arena.ads.nextBoards(); // 5.0: as placas das marcas trocam na pausa técnica
    mode = 'paused';
    pausaTec = true; // 5.2
    hud.techPause(match, [ti], [ti]);
  },
  // W.O.: a dupla do jogador perde no placar máximo do set
  // ti = time da partida que desiste (0 = a dupla de jogadores do time 0; 1 = a outra, quando também é de jogadores)
  campWO(ti = 0) {
    const c = loadCamp(), T = c.cur, nm = T && T.matches.find(x => x.id === match.camp.id);
    if (!nm) { showTitle(); return; }
    const loserIsA = (ti === 0) !== match.camp.flipped;
    const f = formatOf(nm.phase, T.pontos), need = Math.ceil(f.sets.length / 2), sets = [];
    for (let i = 0; i < need; i++) sets.push(loserIsA ? [0, f.sets[i]] : [f.sets[i], 0]);
    campRecord(c, T, nm, sets, true);
  },
  campAfterResult() {
    const c = loadCamp();
    if (c.cur && c.cur.done) this.campPodium(); else this.campTable();
  },
  campPodium() {
    const c = loadCamp();
    if (c.cur && c.cur.done) { c.cur.seen = true; saveCamp(c); }
    if (!match.demo) newMatch('demo', DEFAULT_TEAMS);
    hud.camp = c; setupPorts(); mode = 'menu'; hud.open('camp-podium');
  },
  campDeposit(slot) {
    const c = loadCamp(), sv = readSave(slot);
    if (!sv || !(c.wallet > 0)) { hud.back(); return; }
    sv.money = (sv.money || 0) + c.wallet;
    writeSave(sv);
    hud.toast(`R$ ${c.wallet} depositados na vaga ${slot} do Modo História`, 3);
    c.wallet = 0; saveCamp(c); hud.camp = c;
    hud.back();
  },
  campHome() { hud.camp = null; showTitle(); },
  // </completo>
  devicesChanged() { setupPorts(); }, // 5.0: tipo de botões trocado (ícones)
  devicesChanged() { setupPorts(); },
  players() { openJoin('settings'); },
  // 5.0 Celular: editor dos controles de toque (Configurações → Controles); fechando, volta à mesma tela
  touchEditor() { if (touchEd) touchEd.show(() => { if (hud.stack) hud.render(); }); },
  styleChanged() { applyArtStyle(); },
  audioChanged() { aplicaAudio(); }, // 5.2: Configurações → Áudio
};

// <completo>
// ================= Modo História =================
const story = EVENTO ? null : new StoryMode(document.getElementById('hud'), {
  ico: (k, size = 18) => hud.ico(k, 1, size),
  aspect: () => innerWidth / innerHeight,
  quit: () => { document.getElementById('hud').classList.remove('story-on'); showTitle(); },
  startTutorial: onEnd => {
    document.getElementById('hud').classList.remove('story-on');
    hud.actions.tutorial(() => { enterStoryView(); onEnd(); }, 'giulia_s');
  },
  // tela de versus (especiais da Giulia e da Zefa) antes de cada partida da história
  versus: (info, specials, go) => {
    document.getElementById('hud').classList.add('story-on'); // só a tela de versus (sem o placar)
    setupPorts('solo');
    mode = 'storyvs';
    hud.storyVs = { info, specials, go };
    hud.open('storyvs');
  },
  // cfg: { mode, teams, levels, opts, title }
  startMatch: (cfg, onEnd) => {
    sfx.unlock();
    document.getElementById('hud').classList.remove('story-on');
    game = { mode: cfg.mode, teams: cfg.teams, levels: cfg.levels };
    newMatch(cfg.mode, cfg.teams, cfg.levels, cfg.opts);
    match.story = true;
    setupPorts();
    mode = 'play';
    storyCb = onEnd; storyOverT = 0;
    const wx = match.weather.length ? ` · CLIMA: ${match.weather.map(k => WEATHER[k].icon + ' ' + WEATHER[k].name).join(' e ')}` : '';
    hud.toast(`${cfg.title || 'PARTIDA'} · ATÉ ${match.pointsToWin} PONTOS${wx}`, 4);
  },
});
function enterStoryView() {
  setupPorts('solo');
  for (const p of Object.values(ports)) p.view = null; // no bairro a câmera é de lado: direita = +x
  document.getElementById('hud').classList.add('story-on');
  hud.close();
  mode = 'story';
}
// Modo História: na troca de lado, a Giulia pode usar a mochila (o jogo para enquanto escolhe)
function openSwapBag() {
  const g = match.players.find(p => p.char.id === 'giulia_s'), z = match.players.find(p => p.char.id === 'zefa' && p.team === g.team);
  if (!g) return;
  const m = match;
  hud.swapBag = {
    specials: story.s.specials,
    players: { giulia: g, zefa: z },
    get list() { return story.bagList(); },
    get status() { return hud.condText(g); },
    eat(id) {
      const text = consume(g, id);
      story.useBag(id);
      m.emit('consume', { player: g, item: id, text });
      hud.toast(`Giulia: ${text}`, 2.5);
    },
  };
  mode = 'paused';
  hud.open('swapbag');
}
// </completo>
// 5.0: troca de especiais na troca de lado da Exibição e do Campeonato (não no Tutorial, na demo nem na partida só da CPU)
function swapSpecialsOn() {
  if (match.story || match.demo || match.practice || tutorial || !match.tilt) return false;
  const T = V5.trocaEspeciais || {};
  if (match.camp ? (match.camp.watch || T.campeonato === false) : T.exibicao === false) return false;
  return swapSpecialsList().length > 0;
}
// os atletas dos times dos jogadores (o parceiro da CPU também), na ordem dos times
const swapSpecialsList = () => match.teams.filter(t => t.human).flatMap(t => match.teamPlayers(t.id));
function openSwapSpecials() {
  const m = match, tech = !m.camp && m.consumables.length;
  hud.swapSp = { m, list: swapSpecialsList(), i: 0, after: () => { if (tech && match === m) openTechPause(); else hud.actions.resume(); } };
  mode = 'paused';
  hud.open('swap-sp');
}
// 5.2: filtro creme por cima da cena na pausa no guarda-sol (força do jogador: Configurações → Visual e câmera)
function cremePausa() {
  const F = (V5.pausaTecnica || {}).filtro || {};
  view.cremePausa(hud.naPraia ? fundoPausaNivel() / 10 : 0, banco.grupos, F.cor || '#fbf6e8');
}
function openTechPause() {
  const humans = match.teams.filter(t => t.human).map(t => t.id);
  if (!humans.length) { const res = match.cpuConsume(); if (res.length) hud.toast('PAUSA TÉCNICA · ' + res.join(' · '), 4); return; }
  pausaTec = true; // 5.2: música dos menus na pausa técnica (desde a ida ao banco até o Pronto!)
  // 5.2: pausa técnica no guarda-sol (src/banco.js; editor da Partida → Pausa técnica): cada dupla anda até o banco do
  // lado em que vai jogar, senta com um copo na mão e a tela abre por cima da cena (o jogo fica parado no modo 'banco')
  if (bancoLigado() && arena.fazBanco) {
    mode = 'banco';
    const m = match;
    banco.ida(m, arenaAtual, () => { if (match !== m) return; hud.naPraia = cenaVisivel(); hud.techPause(m, humans); cremePausa(); });
    return;
  }
  mode = 'paused';
  hud.techPause(match, humans);
}
// <completo>
// 5.0 Campeonato: grava o resultado da partida do jogador e mostra a tela de resultado
// 5.0: fim da partida só da CPU assistida — skip (Start): o resto é simulado a partir do placar atual
function campWatchEnd(skip) {
  const c = loadCamp(), T = c.cur, nm = T && T.matches.find(x => x.id === match.camp.id);
  if (!nm || nm.winner !== null) { hud.actions.campTable(); return; }
  if (skip && match.state !== 'over') {
    const cur = match.state === 'setover' ? [0, 0] : [match.teams[0].score, match.teams[1].score];
    campSimulate(T, nm, { sets: match.setHistory, cur });
    campAdvanceT(T);
  } else recordWatched(T, nm, match.setHistory);
  if (T.done) campFinish(c);
  saveCamp(c);
  hud.camp = c;
  const a = teamName(T.teams[nm.a]), b = teamName(T.teams[nm.b]);
  hud.campResult = { won: false, wo: false, vsHuman: true, watch: true, skip: skip && match.state !== 'over', phase: nm.phase, us: a, them: b, winner: teamName(T.teams[nm.winner]), sets: nm.sets, out: [] };
  newMatch('demo', DEFAULT_TEAMS);
  setupPorts(); mode = 'menu';
  hud.open('camp-result');
}
function campFinishMatch() {
  if (match.camp.watch) { campWatchEnd(false); return; }
  const c = loadCamp(), T = c.cur, nm = T && T.matches.find(x => x.id === match.camp.id);
  if (!nm || nm.winner !== null) { hud.actions.campTable(); return; }
  // placar de cada set na ordem a/b da partida (o jogador é sempre o time 0 do motor)
  const sets = match.setHistory.map(s => (match.camp.flipped ? [s[1], s[0]] : [s[0], s[1]]));
  campRecord(c, T, nm, sets, false);
}
function campRecord(c, T, nm, sets, wo) {
  const before = { ...(T.places || {}) };
  recordResult(T, nm, sets);
  // 5.0: "nós" = a dupla de jogadores da partida (a dupla a, quando as duas são de jogadores)
  const usId = isHuman(T, nm.a) ? nm.a : nm.b, themId = usId === nm.a ? nm.b : nm.a, vsHuman = isHuman(T, themId);
  const won = nm.winner === usId, us = teamName(T.teams[usId]), them = teamName(T.teams[themId]);
  // dupla(s) eliminada(s) na fase de grupos (5º a 8º): recordResult já simulou o resto
  const out = humanTeams(T).filter(id => (T.places || {})[id] >= 5 && !before[id]).map(id => ({ name: teamName(T.teams[id]), place: T.places[id] }));
  if (T.done) campFinish(c);
  saveCamp(c);
  hud.camp = c;
  hud.campResult = { won, wo, vsHuman, phase: nm.phase, us, them, winner: teamName(T.teams[nm.winner]), sets: sets.map(s => (nm.a === usId ? s : [s[1], s[0]])), out };
  if (!match.demo) newMatch('demo', DEFAULT_TEAMS);
  setupPorts(); mode = 'menu';
  hud.open('camp-result');
}
function enterStory(sv) { sfx.unlock(); enterStoryView(); story.start(sv); }
function finishStoryMatch(won) {
  const cb = storyCb, m = match;
  storyCb = null;
  // eventos ainda não lidos (ex.: consumível usado na última pausa) saem da mochila agora
  for (const e of m.events) story.onMatchEvent(e, m);
  m.events.length = 0;
  hud.close();
  enterStoryView();
  cb(won, m);
}
// </completo>

seatTouch(); // 5.0 Celular: só o J1, com os controles de toque
showTitle();
if (!MOBILE) openJoin('boot'); // 5.0: antes do menu inicial, cada jogador escolhe o seu dispositivo (no celular, não: só existe o J1)
else if (new URLSearchParams(location.search).has('controles')) hud.actions.touchEditor(); // hub dos editores → Controles de toque
{ const boot = document.getElementById('boot'); if (boot) boot.remove(); } // 5.0: tela de carregamento (index.html)

// <completo>
let teaserCam = null, teaserEv = null;
// 5.0 Teaser (docs/teaser.html abre o jogo com ?teaser): um pequeno filme com tudo o que existe nos
// gráficos e nos golpes, dirigido por src/teaser.js com o próprio motor do jogo
if (new URLSearchParams(location.search).has('teaser')) {
  import('./teaser.js').then(T => T.startTeaser({
    hud, view, arena, weatherFx, settings, camera,
    get match() { return match; },
    newMatch: (teams, opts) => newMatch('demo', teams, {}, opts || {}),
    setArt: style => { settings.art = style; applyArtStyle(); }, // não grava nas preferências do jogador
    setCamera: fn => { teaserCam = fn; },
    onEvent: fn => { teaserEv = fn; },
    setExportMode: on => { exportMode = !!on; }, frameStep: dt => frameStep(dt), // exportar MP4 quadro a quadro
  }));
}
// </completo>

// No itch.io o jogo roda dentro de um quadro (iframe): o primeiro clique traz o teclado para o jogo.
addEventListener('pointerdown', () => { window.focus(); sfx.unlock(); });

// Controle que o navegador não reconhece e que não tem perfil conhecido: sugere calibrar.
addEventListener('gamepadconnected', e => {
  // 5.0: o estilo dos ícones vem do controle de cada jogador (tela Jogadores)
  if ([1, 2, 3, 4].some(n => seats[n] && seats[n].kind === 'pad' && seats[n].index === e.gamepad.index)) setupPorts();
  if (padProfile(e.gamepad).source === 'desconhecido') {
    hud.toast('Controle não reconhecido: calibre em Configurações → Calibrar controle');
  }
});

// A abertura da câmera (que mantém a largura da quadra visível em telas estreitas) fica no rig.
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  penPost.setSize(w, h);
  brushPost.setSize(w, h);
  collagePost.setSize(w, h);
  view.rig.setAspect(w / h);
  if (story && story.street) story.street.setAspect(w / h); // @completo
}
addEventListener('resize', resize);
resize();

let last = performance.now();
let acc = 0;
let time = 0;

// 5.0: retorno nos menus — som ao mudar de item e ao confirmar, e uma vibração curta no controle
let menuHoldA = 0;
function menuFeel(strong) {
  sfx.onEvent({ type: 'select', vol: strong ? 0.8 : 0.4 });
  try {
    for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
      if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect('dual-rumble', { duration: strong ? 60 : 25, strongMagnitude: strong ? 0.35 : 0, weakMagnitude: strong ? 0.5 : 0.25 });
    }
  } catch (e) { /* controle sem vibração */ }
}
function menuInput(dt, escTapped) {
  // 5.0: pausa técnica — só o jogador do atleta que está escolhendo move o cursor (os outros não mexem)
  const tw = hud.twOwner && hud.twOwner();
  const p = tw ? (ports[tw] || menuPort) : menuPort;
  // calibrando: os botões do controle são lidos crus pela HUD; só o Esc do teclado cancela
  if (hud.screen === 'calibrate') {
    hud.calibTick(dt);
    if (escTapped) hud.activate('calib-cancel');
    return;
  }
  // 5.0: padrão de controle dos menus (ver Port.menu em src/input.js) — ↑↓ navega · ◀▶ muda a opção (fora das
  // opções, ←→ vai para o botão ao lado, ex.: Voltar ↔ Avançar)
  const k = p.menu();
  if (k.up) hud.move(-1);
  else if (k.down) hud.move(1);
  let sided = false;
  if (k.left) sided = hud.side(-1);
  else if (k.right) sided = hud.side(1);
  if (k.up || k.down || sided) menuFeel(false);
  // segurar Start (2 s, editável): passa direto pelas etapas e aperta o Pronto! (só conta um Start apertado já no menu,
  // para o Start que abriu a pausa não fechá-la sozinho)
  menuHoldA = k.start ? 0.001 : (k.holdStart && menuHoldA > 0 ? menuHoldA + dt : 0);
  if (menuHoldA >= menuHoldTime()) { menuHoldA = -99; menuFeel(true); hud.rush(); return; }
  // teste do controle na tela de configurações
  if (hud.screen === 'set-controls') {
    const a = ['A', 'B', 'C', 'D', 'R', 'L', 'L2', 'R2', 'sel', 'start'].find(k => p.pressed(k));
    if (a) hud.setLastButton(a);
  }
  if (k.a) { sfx.unlock(); menuFeel(true); hud.confirm(); }        // A: acessa o botão / muda a opção (→)
  else if (k.x) { if (hud.alt()) menuFeel(false); }                // X: muda a opção (←)
  else if (k.start) { sfx.unlock(); if (hud.focusNav('next')) menuFeel(false); } // Start: cursor no Avançar / Pronto!
  else if (k.b) { if (hud.focusNav('back')) menuFeel(false); }     // B: cursor no Voltar (na pausa: volta ao jogo)
}

// liga/desliga as ajudas visuais (nota da ação, arco da trajetória e alvo no chão) — 5.0: sem botão na partida
function toggleAssists() {
  settings.assists = !settings.assists;
  saveSettings();
  hud.toast(`Ajudas visuais: ${settings.assists ? 'ligadas' : 'desligadas'}`);
}

function consumeAll() {
  menuPort.consume();
  for (const p of Object.values(ports)) p.consume();
}

// 5.0: diagnóstico da CPU (Configurações → Diagnóstico da CPU): em cima de cada atleta da CPU, o que
// ela está fazendo; no canto, quadros por segundo e o relógio da partida
const dbg = { el: null, tags: [], fps: 60 };
function cpuDebug(dt) {
  const on = settings.cpuDebug && mode === 'play' && match && !match.demo;
  if (!on) { if (dbg.el) dbg.el.hidden = true; return; }
  if (!dbg.el) { dbg.el = document.createElement('div'); dbg.el.className = 'cpu-debug'; document.body.append(dbg.el); }
  dbg.el.hidden = false;
  dbg.fps = dbg.fps * 0.95 + (dt > 0 ? 1 / dt : 60) * 0.05;
  const v = new THREE.Vector3(), w = innerWidth, h = innerHeight;
  const rows = [`<div class="cd-top">${Math.round(dbg.fps)} quadros/s · partida ${(match.clock || 0).toFixed(1)} s · ${match.state}${match.tiltPause ? ' · PAUSA PARA MIRAR' : ''}</div>`];
  for (const pl of match.players) {
    if (!pl.ai) continue;
    const plan = match.cpu.plans[pl.team];
    let txt;
    if (plan && plan.receiver === pl) {
      txt = plan.react > 0 ? `reagindo ${plan.react.toFixed(2)} s` : `indo na bola · ${plan.kind}${plan.key ? ' · botão ' + plan.key : ''}${plan.zone ? ' · ' + plan.zone : ''}`;
    } else txt = match.state === 'serve' ? 'saque' : 'posição';
    if (!pl.canAct()) txt += ` · ${pl.state}`;
    const spd = Math.hypot(pl.vx || 0, pl.vz || 0).toFixed(1);
    v.set(pl.x, pl.y + 2.7, pl.z).project(camera);
    rows.push(`<div class="cd-tag" style="left:${((v.x + 1) / 2 * w).toFixed(0)}px;top:${((1 - v.y) / 2 * h).toFixed(0)}px"><b>${pl.char.name}</b> nv ${pl.level || '?'}<br>${txt}<br>vel ${spd} m/s</div>`);
  }
  dbg.el.innerHTML = rows.join('');
}
// 5.0 Teaser → MP4: na exportação o quadro é avançado à mão, com passo fixo (__rf.frameStep), e não pelo relógio
let exportMode = false;
let wasVs = false; // 5.0: a tela Versus acabou de aparecer?
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!exportMode) {
    const t0 = performance.now();
    frameStep(dt);
    cpuMs = cpuMs * 0.9 + (performance.now() - t0) * 0.1; // 5.2: tempo do processador por quadro (diagnóstico do executável)
  }
}
let cpuMs = 0, testeSemPost = false; // testeSemPost: só no teste de desempenho (Colagem sem o efeito do cenário)

// 5.2: teste de desempenho do executável do Evento (Ctrl+Shift+T no executável; __rf.testeDesempenho()):
// mede quadros/s e o tempo do processador por quadro em cada configuração, 5 s cada, e volta tudo como estava.
// Só mede: nada é gravado nas configurações do jogador.
async function testeDesempenho(aviso = () => {}) {
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const mede = async () => {
    await espera(1200); // assenta
    let n = 0, pior = 0, ant = performance.now(), cpu = 0; const t0 = ant;
    await new Promise(ok => { const f = () => { const a = performance.now(); pior = Math.max(pior, a - ant); ant = a; n++; cpu += cpuMs;
      if (a - t0 < 4000) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    return { fps: Math.round(n * 1000 / (performance.now() - t0) * 10) / 10, pior: Math.round(pior), cpu: Math.round(cpu / n * 10) / 10 };
  };
  const dpr0 = renderer.getPixelRatio(), art0 = settings.art;
  const chuva = scene.children.filter(o => o.isLineSegments && o.frustumCulled === false);
  const chuvaVis = chuva.map(o => o.visible), wUpd = weatherFx.update;
  const praiaVis = beachLife.root ? beachLife.root.visible : true, pUpd = beachLife.update;
  const semPublico = on => { // o público é refeito quando o estilo muda: pega o de agora
    const t = view.torcida; if (!t) return;
    if (on) { if (!t._updTeste) { t._updTeste = t.update; t.update = () => {}; } }
    else if (t._updTeste) { t.update = t._updTeste; delete t._updTeste; }
    for (const p of t.people) { p.mesh.visible = p.shadow.visible = on ? false : p.feito >= p.F; }
  };
  const semPraia = on => { if (beachLife.root) beachLife.root.visible = on ? false : praiaVis; beachLife.update = on ? () => {} : pUpd; };
  const semChuva = on => { chuva.forEach((o, i) => { o.visible = on ? false : chuvaVis[i]; }); weatherFx.update = on ? () => {} : wUpd; };
  const res = v => { renderer.setPixelRatio(v); resize(); };
  const passos = [
    ['Normal', () => {}],
    ['Resolução 50%', () => res(dpr0 * 0.5)],
    ['Resolução 75%', () => res(dpr0 * 0.75)],
    ['Colagem sem o efeito do cenário', () => { res(dpr0); testeSemPost = true; }],
    ['Colagem com os atletas parados no desenho', () => { testeSemPost = false; view.testeCongela = true; }],
    ['Estilo Cartoon (sem Colagem)', () => { view.testeCongela = false; settings.art = 'cartoon'; }],
    ['Sem público', () => { settings.art = art0; semPublico(true); }],
    ['Sem seres da praia', () => { semPublico(false); semPraia(true); }],
    ['Sem chuva', () => { semPraia(false); semChuva(true); }],
    ['Sem público, praia e chuva', () => { semPublico(true); semPraia(true); }],
  ];
  const out = [];
  try {
    for (let i = 0; i < passos.length; i++) {
      const [nome, faz] = passos[i];
      aviso(`Teste de desempenho ${i + 1}/${passos.length}: ${nome}`);
      faz();
      out.push({ nome, ...(await mede()) });
    }
  } finally {
    semPublico(false); semPraia(false); semChuva(false); settings.art = art0; res(dpr0); testeSemPost = false; view.testeCongela = false;
  }
  return out;
}
function frameStep(dt) {
  const vsScreen = mode === 'storyvs' || (mode === 'select' && select.phase === 'vs'); // 5.0: tela Versus (seleção ou história)
  if (vsScreen && !wasVs) { sfx.unlock(); sfx.onEvent({ type: 'versus' }); } // 5.0: som da tela Versus (src/data/musica.js → efeitos.versus)
  wasVs = vsScreen;
  if (music.naPausa) {
    // 5.2: música dos menus na pausa técnica (musica.js → menusNaPausa): a dos menus só emudece na partida e volta
    // num fade na pausa técnica (a rádio some sem parar) e de volta aos menus
    const tec = pausaTec && match && !match.demo && (mode === 'banco' || mode === 'paused');
    if (tec || (!vsScreen && (mode === 'menu' || mode === 'select' || mode === 'join' || mode === 'creator'))) music.unmute();
    else if (vsScreen || (match && !match.demo && (mode === 'play' || mode === 'paused' || mode === 'banco'))) music.mute();
    radio.duck(tec);
  } else if (vsScreen || (match && !match.demo && (mode === 'play' || mode === 'paused'))) music.stop(); // 5.0: apareceu o Versus ou a partida começou: a música dos menus some num fade
  else if (music.stoppedByMatch && (mode === 'menu' || mode === 'select' || mode === 'join' || mode === 'creator')) music.afterMatch(); // 5.0: de volta aos menus depois da partida: outra música
  // 5.2: rádio das partidas: toca durante a partida de verdade (jogo, pausa, pausa técnica, sorteio); nos menus some num fade
  if (match && !match.demo && !vsScreen && !['menu', 'select', 'join', 'creator', 'story', 'storyvs'].includes(mode)) radio.start();
  else radio.stop();
  menuPort.poll();
  for (const p of Object.values(ports)) p.poll();
  const escTapped = keyboard.tapped.has('Escape');
  if (mode === 'join') joinScreen.update();
  keyboard.endFrame();
  touchEndFrame();
  // 5.0 Celular: direcional e botões só na partida (e no bairro do Modo História); pausa também no bairro; formação só na partida
  if (touch) touch.setVisible(mode === 'play' || mode === 'story', mode === 'play' || mode === 'story', mode === 'play' && !(match && match.camp && match.camp.watch)); // @completo
  // @evento: if (touch) touch.setVisible(mode === 'play', mode === 'play', mode === 'play');

  // <completo>
  if (mode === 'storyvs') { // tela de versus por cima do bairro
    menuInput(dt, escTapped);
    consumeAll();
    time += dt;
    hud.update(match, dt);
    renderer.render(story.street.scene, story.street.camera);
    return;
  }
  if (mode === 'story') {
    story.update(dt, time, menuPort, ports[1]);
    consumeAll();
    time += dt;
    renderer.render(story.street.scene, story.street.camera);
    return;
  }
  // </completo>
  if (mode === 'creator') {
    creator.update(dt, time, menuPort);
    consumeAll();
    acc += dt * match.timeScale; // partida de fundo continua
    while (acc >= DT) { match.step(DT, {}); acc -= DT; }
    if (match.demo && match.state === 'over') newMatch('demo', DEFAULT_TEAMS);
  } else if (mode === 'join') {
    consumeAll();
    acc += dt * match.timeScale; // partida de fundo continua
    while (acc >= DT) { match.step(DT, {}); acc -= DT; }
    if (match.demo && match.state === 'over') newMatch('demo', DEFAULT_TEAMS);
  } else if (mode === 'select') {
    select.update(dt, time);
    consumeAll();
    acc += dt * match.timeScale; // partida de fundo continua
    while (acc >= DT) { match.step(DT, {}); acc -= DT; }
    if (match.demo && match.state === 'over') newMatch('demo', DEFAULT_TEAMS);
  } else if (mode === 'banco') {
    // 5.2: pausa técnica no guarda-sol — a partida fica parada, os atletas andam até o banco / de volta e a cena
    // continua viva; com a tela da pausa aberta, os menus funcionam como na pausa
    if (hud.screen) menuInput(dt, escTapped);
    consumeAll();
    banco.update(dt);
    // 5.2: o item na mão de quem está escolhendo acompanha o cursor da pausa técnica
    if (hud.screen === 'timeout-pick' && hud.tw) { const it = hud.items()[hud.idx], id = it && String(it.id); banco.maoNaPausa(hud.tw, id && id.startsWith('tpick:') ? id.slice(6) : null); }
  } else if (mode === 'menu' || mode === 'paused') {
    menuInput(dt, escTapped);
    consumeAll();
    if (mode === 'menu') {
      // partida de fundo (demo) ou tela de fim de jogo
      acc += dt * match.timeScale;
      while (acc >= DT) { match.step(DT, {}); acc -= DT; }
      if (match.demo && match.state === 'over') { newMatch('demo', DEFAULT_TEAMS); }
    }
  } else {
    const anyPressed = a => Object.values(ports).some(p => p.pressed(a));
    if (false && TRAINING && anyPressed('L')) { // 5.0: LB é especial (LB LB); sem câmera lenta
      slowIdx = (slowIdx + 1) % SLOW_STEPS.length; // normal → 90% → 75% → 50% → normal
      hud.setSlow(slowFactor());
    }
    if (pendingToss) { const k = pendingToss; pendingToss = null; startToss(k); }
    // 5.0 modo Padrão: LT / RT trocam os especiais e o Select troca a formação; as ajudas visuais ficam em
    // Configurações → Ajudas (sem botão na partida)
    if (mode !== 'play') { /* sorteio aberto */ }
    // <completo>
    else if (anyPressed('start') && match.camp && match.camp.watch) {
      consumeAll();
      campWatchEnd(true);
    }
    // </completo>
    else if (anyPressed('start')) {
      mode = 'paused';
      hud.open('pause');
      consumeAll();
    } else if (tutorial && tutorial.blocking) {
      // Tutorial: cartão da lição aberto (início, concluída, fim) — o jogo espera o botão de confirmar
      tutorial.input(ports);
      consumeAll();
    } else {
      acc += dt * match.timeScale * slowFactor() * tutFactor();
      while (acc >= DT) {
        match.step(DT, ports);
        consumeAll();
        acc -= DT;
      }
    }
  }

  for (const e of match.events) {
    if (tutorial) tutorial.onEvent(e);
    if (match.story) story.onMatchEvent(e, match); // @completo
    if (e.type === 'over' && match.story) storyOverT = 3; // @completo
    // 5.0: as placas das marcas só trocam na pausa técnica (troca de lado); a faixa do avião segue como era
    if (e.type === 'swap') arena.ads.nextBoards();
    if (e.type === 'swap' && match.story && mode === 'play') openSwapBag(); // @completo
    // 5.0 Exibição e Campeonato: na troca de lado, os jogadores podem trocar os especiais (editor da Partida →
    // Especiais 50% e 100% → Troca de especiais na partida); na Exibição, depois vem a pausa técnica
    else if (e.type === 'swap' && mode === 'play' && swapSpecialsOn()) openSwapSpecials(); // @completo
    // @evento: if (e.type === 'swap' && mode === 'play' && swapSpecialsOn()) openSwapSpecials();
    // 5.0 Exibição: a pausa técnica acontece na troca de lado (cada atleta escolhe 1 consumível; a CPU também consome)
    else if (e.type === 'swap' && !match.story && !match.demo && !match.camp && mode === 'play' && match.consumables.length) openTechPause();
    // <completo>
    // 5.0: fim de set (melhor de 3): intervalo e depois a escolha / o sorteio do próximo set
    if (e.type === 'setOver') setBreakT = 2.6;
    // 5.0 Campeonato: a CPU pede o tempo técnico dela quando está perdendo por 3 ou mais na reta final
    if (e.type === 'point' && match.camp) {
      for (const ti of [0, 1]) {
        const t = match.teams[ti], o = match.teams[1 - ti];
        if (t.human || !(match.tempos[ti] > 0) || match.state !== 'point') continue;
        if (o.score - t.score >= 3 && o.score >= match.pointsToWin - 8) {
          match.useTempo(ti);
          arena.ads.nextBoards(); // 5.0: as placas das marcas trocam no tempo técnico
          const res = match.cpuConsume(ti);
          hud.toast(`TEMPO TÉCNICO · ${t.name}${res.length ? ': ' + res.join(' · ') : ''}`, 4);
        }
      }
    }
    if (e.type === 'over' && match.camp) campOverT = 2.6;
    if (teaserEv) teaserEv(e);
    // </completo>
    hud.onEvent(e, match);
    sfx.onEvent(e, match); // 5.0: na partida de fundo, os apitos ficam de fora
    view.onEvent(e);
    if (e.type === 'over' && !match.demo && !match.story) mode = 'menu'; // menu de fim de jogo
  }
  match.events.length = 0;
  if (tutorial && mode === 'play') tutorial.update(dt);
  // <completo>
  if (setBreakT > 0 && mode === 'play') {
    setBreakT -= dt;
    if (setBreakT <= 0) {
      mode = 'paused';
      // 2º set: quem perdeu o sorteio escolhe · 3º set (decisivo): novo cara ou coroa
      hud.setBreak(match, () => startToss(match.setNo + 1 >= 2 ? 'set3' : 'choice'));
    }
  }
  if (campOverT > 0) { campOverT -= dt; if (campOverT <= 0 && match.camp && match.state === 'over') campFinishMatch(); }
  if (storyCb && storyOverT > 0) { storyOverT -= dt; if (storyOverT <= 0) finishStoryMatch(match.winner === 0); }
  // </completo>
  // 5.2: câmera lenta da mira — enquanto o jogador mira, tudo anda na mesma velocidade reduzida: atletas
  // (respiração, pulo, quem mira), público, seres da praia, clima e cenário. A seta e a câmera ficam normais.
  const aimK = match && match.aimSlow ? match.aimSlow() : 1;
  weatherFx.update(mode === 'paused' ? 0 : dt * aimK);
  beachLife.update(mode === 'paused' ? 0 : dt * aimK);

  const animDt = (mode === 'play' ? dt * slowFactor() * tutFactor() : dt) * aimK;
  time += animDt;
  if (mode !== 'paused') {
    view.update(animDt, time, aimK < 1 ? dt : animDt); // 5.2: a seta e a câmera no tempo normal
    if (teaserCam) teaserCam(camera, animDt); // 5.0 Teaser: câmera de clipe // @completo
    arena.update(time, camera); // depois da câmera: céu e objetos que tapam a visão
  }
  hud.update(match, dt);
  cpuDebug(dt);
  if (settings.art === 'caneta') penPost.render(scene, camera, arena.root, view.root, time);
  else if (settings.art === 'pincel') brushPost.render(scene, camera, arena.root, view.root, time);
  else if (settings.art === 'colagem' && !testeSemPost) collagePost.render(scene, camera, arena.root, view.root, time);
  else renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// ganchos de depuração
window.__rf = { touch, touchEd, get match() { return match; }, get mode() { return mode; }, hud, music, scene, camera, view, select, arena, newMatch: (...a) => newMatch(...a), renderer,
  story, finishStoryMatch: won => finishStoryMatch(won), // @completo
  setExportMode: on => { exportMode = !!on; }, frameStep: dt => frameStep(dt),
  testeDesempenho, get cpuMs() { return cpuMs; }, // 5.2: diagnóstico do executável do Evento
  // 5.2: Editor de posição (docs/editor-posicao.html): uma partida parada já com as duplas sentadas no banco da pausa
  // técnica, sem passar por menus (nem pela tela Jogadores). ids = [[a, b], [c, d]]; tela = abre a tela da pausa por cima
  simulaPausa({ ids, arena: ar = 'copacabana', tela = false } = {}) {
    if (joinScreen.active) joinScreen.close(); joinBack = null; // a tela Jogadores da abertura não entra no editor
    hud.close();
    newMatch('solo', ids, {}, { arena: ar, consumables: ['mate', 'suco', 'brownie', 'sanduiche', 'protetor'] });
    const m = match;
    m.ball.kill && m.ball.kill();
    mode = 'banco';
    banco.ida(m, ar, () => {});
    banco.sentaJa();
    if (tela) { hud.naPraia = cenaVisivel(); hud.techPause(m, [0]); cremePausa(); }
    return m;
  } };
