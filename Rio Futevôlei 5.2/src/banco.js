// 5.2: pausa técnica da Exibição no guarda-sol. Na troca de lado, cada dupla anda até um banco (guarda-sol + cadeiras
// de praia) do lado da quadra em que vai jogar o próximo período e senta com um copo de mate ou suco na mão; a tela
// da pausa técnica abre por cima da cena (src/hud.js → naPraia). No Pronto!, a troca de lado acontece, eles levantam
// e andam até as posições do lado novo, e o jogo segue. Números em src/data/partida5.js → pausaTecnica (editor da
// Partida → Pausa técnica); pose "sentado" em src/data/golpes-poses.js (editor de Movimentos); copo em src/art/brush.js.
// Usado em src/main.js (openTechPause / resume, modo 'banco').
import { V5 } from './v5.js';
import ARENAS from './data/arenas.js';
import { ITEMS } from './items.js';

// 5.2: spot da equipe na saída da quadra (src/data/arenas.js → pausaSaida; editor de Arena → Pausa técnica)
export const SAIDA_PADRAO = { esquerda: { x: -3.2, z: 6.6, raio: 1.2 }, direita: { x: 3.2, z: 6.6, raio: 1.2 } };
function spotSaida(arenaId, lado) {
  const S = ARENAS.pausaSaida || {}, k = lado < 0 ? 'esquerda' : 'direita';
  return { ...SAIDA_PADRAO[k], ...((S.padrao || {})[k] || {}), ...((S[arenaId] || {})[k] || {}) };
}

const cfg = () => V5.pausaTecnica || {};
export const bancoLigado = () => cfg().ligado !== false;
export const cenaVisivel = () => cfg().cenaVisivel !== false;
const num = (v, d) => (Number.isFinite(+v) ? +v : d);

// 5.2: onde o atleta senta em relação à cadeira (pausaTecnica.sentado; Editor de posição da pausa técnica):
// frente = m para onde ele olha (+ = para a ponta do assento), profundidade = m para o lado da câmera (+) ou do fundo
// (−) a partir do meio da cadeira (0 = no meio: a armação do lado da câmera fica na frente dele e a do fundo atrás),
// altura = m acima da areia. A cadeira fica 0,5 m atrás (para o fundo) da linha do banco (fazBanco)
const SENTADO_PADRAO = { frente: 0, profundidade: 0.1, altura: 0 };
function posSentado(a) {
  const S = { ...SENTADO_PADRAO, ...(cfg().sentado || {}) };
  return { x: a.assento.x + a.facing * num(S.frente, 0), z: a.assento.z + num(S.profundidade, 0.1), y: num(S.altura, 0) };
}

// 5.2: tamanho, giro e inclinação das cadeiras (Editor de posição)
const ajusteCadeira = () => ({ escala: num(cfg().escalaCadeira, 1.3), giro: num(cfg().giroCadeira, 0), inclina: num(cfg().inclinaCadeira, 0) });

export class Banco {
  constructor(arena) {
    this.arena = arena;
    this.grupos = [];
    this.fase = null; // null | 'indo' | 'sentado' | 'voltando'
    this.lista = [];  // { pl, x, z, facing }
    this.t = 0;
  }
  get ativo() { return !!this.fase; }

  // anda até o banco do lado novo; aoSentar() quando todos sentaram
  ida(match, arenaId, aoSentar) {
    const C = cfg(), P = C.porArena && C.porArena[arenaId] || {};
    const frente = num(P.frente ?? C.frente, 7.9), dist = num(P.distancia ?? C.distancia, 6.8), esp = num(C.espaco, 1.2);
    this.limpa();
    this.match = match; this.aoFim = aoSentar; this.lista = []; this.t = 0;
    const copo = C.copo || {};
    for (const t of match.teams) {
      const lado = -t.side; // a troca de lado ainda não aconteceu: a dupla vai para o outro lado
      const cx = lado * dist, olha = -lado; // sentados olhando para a quadra
      const ii = lado < 0 ? 0 : 1;
      const jogadores = match.players.filter(p => p.team === t.id).sort((a, b) => (a.x - b.x) * lado);
      const n = jogadores.length;
      const g = this.arena.fazBanco({
        guardaSol: (C.guardaSol || [0, 2])[ii], cadeira: (C.cadeira || [0, 1])[ii], n, espaco: esp, olha,
        escalaCadeira: num(C.escalaCadeira, 1.3), escalaGuardaSol: num(C.escalaGuardaSol, 1.12),
      });
      g.position.set(cx, 0, frente);
      if (g.userData.ajustaCadeiras) g.userData.ajustaCadeiras(ajusteCadeira());
      this.grupos.push(g);
      // 5.2: primeiro saem da quadra pela frente até o spot da equipe (sem atravessar a rede): dois pontos bem
      // separados dentro do spot, em lados opostos de um diâmetro sorteado; cada um vai para o ponto mais perto dele
      const sp = spotSaida(arenaId, t.side), r = Math.max(0, num(sp.raio, 1.2)) * 0.75, ang = Math.random() * Math.PI * 2;
      const pts = [[num(sp.x, 0) + Math.cos(ang) * r, num(sp.z, 6.6) + Math.sin(ang) * r], [num(sp.x, 0) - Math.cos(ang) * r, num(sp.z, 6.6) - Math.sin(ang) * r]];
      const d2 = (pl, q) => (pl.x - q[0]) ** 2 + (pl.z - q[1]) ** 2;
      const via = jogadores.length === 2 && d2(jogadores[0], pts[1]) + d2(jogadores[1], pts[0]) < d2(jogadores[0], pts[0]) + d2(jogadores[1], pts[1]) ? [pts[1], pts[0]] : pts;
      // o mais perto da rede senta na cadeira de dentro
      jogadores.forEach((pl, i) => {
        const x = cx + (i - (n - 1) / 2) * esp * lado;
        // 5.2: quem é de um jogador começa com o item que abre selecionado na tela (o Mate); a CPU, mate ou suco
        const cons = match.consumables || [];
        const tipo = pl.ai ? (Math.random() < 0.5 ? 'mate' : 'suco') : (cons.includes('mate') ? 'mate' : cons[0] || 'mate');
        this.segura(pl, tipo);
        this.prepara(pl);
        pl.banco = 'indo';
        const v = via[i] || [num(sp.x, 0), num(sp.z, 6.6)];
        const a = { pl, facing: olha, assento: { x, z: frente - 0.5 }, via: [{ x: v[0], z: v[1] }] };
        const ps = posSentado(a); a.x = ps.x; a.z = ps.z;
        this.lista.push(a);
      });
    }
    match.ball.kill && match.ball.kill();
    this.fase = 'indo';
  }

  // levanta e anda até as posições do lado novo (a troca de lado e a arrumação do saque acontecem agora); aoChegar()
  volta(aoChegar) {
    const m = this.match;
    if (!m) { this.limpa(); aoChegar(); return; }
    const onde = m.players.map(p => [p.x, p.z]);
    m.pendingSwap = false;
    if (m.swapping) { m.swapping = false; m.swapSides(); }
    m.players.forEach(p => { p.mood = null; });
    m.resetRally(m.nextServe); // posições do próximo saque (no lado novo)
    this.lista = m.players.map((pl, i) => {
      const alvo = { pl, x: pl.x, z: pl.z, facing: pl.facing };
      [pl.x, pl.z] = onde[i];
      pl.banco = 'voltando'; pl.copo = null; pl.y = 0;
      return alvo;
    });
    this.aoFim = aoChegar; this.t = 0;
    this.fase = 'voltando';
  }

  // 5.2: o item na mão do atleta sentado: mate e suco = copo desenhado (cores em pausaTecnica.copo); os outros
  // consumíveis = a imagem do item (editor de itens) ou, sem imagem, o emoji. Ver drawItemMao em src/art/brush.js
  segura(pl, tipo) {
    const copo = cfg().copo || {};
    if (copo.ligado === false || !tipo) { pl.copo = null; return; }
    if (pl.copo && pl.copo.tipo === tipo) return;
    const it = ITEMS[tipo] || {};
    pl.copo = { tipo, cor: copo[tipo] || (tipo === 'mate' ? '#b8742a' : '#ff8a1a'), tamanho: num(copo.tamanho, 1), limao: tipo === 'mate',
      img: tipo === 'mate' || tipo === 'suco' ? null : it.image || null, emoji: it.icon || null, dx: num(copo.dx, 0), dy: num(copo.dy, 0) };
  }
  // 5.2: a cada quadro da pausa: o atleta que está escolhendo segura o item marcado pelo cursor; quem já escolheu, o
  // item escolhido. tw = hud.tw; cursor = id do consumível sob o cursor (null = cursor fora deles, fica o último)
  maoNaPausa(tw, cursor) {
    if (this.fase !== 'sentado' || !tw) return;
    tw.list.forEach((pl, i) => {
      if (i === tw.i) { if (cursor) this.segura(pl, cursor); }
      else if (i < tw.i && tw.picks[i]) this.segura(pl, tw.picks[i]);
    });
  }

  // 5.2: Editor de posição — todos já sentados, sem a caminhada (depois de ida())
  sentaJa() {
    for (const a of this.lista) { a.via = []; const pl = a.pl; pl.x = a.x; pl.z = a.z; pl.facing = a.facing; pl.vx = pl.vz = pl.speed = 0; pl.banco = 'sentado'; }
    this.update(0);
  }

  prepara(pl) {
    Object.assign(pl, { y: 0, vx: 0, vz: 0, vy: 0, speed: 0, state: 'ground', swing: null, telegraph: null, mood: null, hold: null, landT: 0, pushT: 0 });
  }

  // a cada quadro do modo 'banco' (main.js): anda, senta, segura a bola com quem vai sacar
  update(dt) {
    // 5.2: sentados — lugar e item na mão seguem os números a cada quadro (o Editor de posição muda ao vivo)
    if (this.fase === 'sentado') {
      const copo = cfg().copo || {}, aj = ajusteCadeira();
      for (const g of this.grupos) if (g.userData.ajustaCadeiras) g.userData.ajustaCadeiras(aj);
      for (const a of this.lista) {
        if (a.pl.banco !== 'sentado' || !a.assento) continue;
        const ps = posSentado(a); a.pl.x = ps.x; a.pl.z = ps.z; a.pl.y = ps.y;
        if (a.pl.copo) Object.assign(a.pl.copo, { dx: num(copo.dx, 0), dy: num(copo.dy, 0), tamanho: num(copo.tamanho, 1) });
      }
      return;
    }
    if (this.fase !== 'indo' && this.fase !== 'voltando') return;
    const vel = Math.max(0.5, num(cfg().velocidade, 3.4));
    this.t += dt;
    let todos = true;
    for (const a of this.lista) {
      const pl = a.pl;
      if (pl.banco === 'sentado' || pl.banco === 'pronto') continue;
      const passo = vel * dt;
      // 5.2: passa antes pelo spot da saída da quadra (a.via), depois segue para a cadeira
      if (a.via && a.via.length) {
        const w = a.via[0], wd = Math.hypot(w.x - pl.x, w.z - pl.z);
        if (wd <= passo || this.t > 8) { pl.x = w.x; pl.z = w.z; a.via.shift(); todos = false; continue; }
      }
      const alvo = a.via && a.via.length ? a.via[0] : a;
      const dx = alvo.x - pl.x, dz = alvo.z - pl.z, d = Math.hypot(dx, dz);
      if (alvo === a && (d <= passo || this.t > 14)) {
        pl.x = a.x; pl.z = a.z; pl.vx = pl.vz = pl.speed = 0; pl.facing = a.facing;
        if (a.assento) pl.y = posSentado(a).y;
        pl.banco = this.fase === 'indo' ? 'sentado' : 'pronto';
        continue;
      }
      todos = false;
      pl.x += dx / d * passo; pl.z += dz / d * passo;
      pl.vx = dx / d * vel; pl.vz = dz / d * vel; pl.speed = vel;
      if (Math.abs(dx) > 0.05) pl.facing = Math.sign(dx);
      pl.runPhase = (pl.runPhase || 0) + vel * dt * 2.1;
    }
    const m = this.match;
    if (this.fase === 'voltando' && m && m.server && m.ball.hold) m.ball.hold(m.serveBallPos()); // a bola vai na mão de quem saca
    if (!todos) return;
    const fim = this.aoFim; this.aoFim = null;
    if (this.fase === 'indo') this.fase = 'sentado';
    else { this.limpa(); }
    if (fim) fim();
  }

  // tira o banco da areia e devolve os atletas ao jogo normal
  limpa() {
    for (const g of this.grupos) g.removeFromParent();
    this.grupos = [];
    for (const a of this.lista) { a.pl.banco = null; a.pl.copo = null; }
    this.lista = [];
    this.fase = null;
  }
}
