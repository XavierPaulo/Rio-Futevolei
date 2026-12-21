// 5.0: Tutorial — o Treinador Moacir (CT da Urca) ensina os fundamentos, uma lição por vez.
// Cada lição tem início e fim: um cartão no meio da tela com o texto (o jogo espera; o jogador lê e
// aperta o botão de confirmar para começar), a prática (o texto fica embaixo, menor) e o cartão de
// lição concluída. Cada lição começa numa partida nova de treino (Match com practice: sem placar,
// a CPU sempre saca a bola colocada). As lições em dupla têm a parceira da CPU.
// Os textos, títulos e repetições ficam em src/data/partida5.js (tutorial; editor da Partida → Tutorial);
// o que conclui cada lição fica aqui (CHECKS, pelo id da lição).
import { SPECIAL } from './config.js';
import { V5 } from './v5.js';
import { portrait } from './ui/portraits.js';
import { formata } from './textos.js';
import { settings } from './ui/settings.js';
import { TILT } from './tilt.js'; // 5.2: nomes dos especiais (lição de trocar especiais)

const OK_KEY = 'C'; // o botão de confirmar dos menus (A no Xbox, ✕ no PlayStation, a tecla de pulo no teclado)
const turned = e => Math.abs(Math.atan2(Math.sin(e.tilt.angle - e.tilt.base), Math.cos(e.tilt.angle - e.tilt.base))) > 0.6;

// o que conclui cada lição (uma vez; a lição pede "repeticoes" vezes)
//   moved: metros andados · hit(e, t): toque do jogador · special: saiu um especial do jogador
//   swap (5.2): trocar os especiais — vale uma troca do de ataque e uma do de defesa por vez (com 2 repetições, um de
//     cada); os especiais escolhidos aparecem no cartão (o placar, onde eles ficam na partida, está escondido aqui)
//   duo: lição em dupla (a parceira é da CPU) · noServe: sem saque (a bola fica parada) · fill: barra cheia
const CHECKS = {
  andar: { moved: 4, noServe: true },
  rapida: { hit: e => e.tilt && e.tilt.key === 'A' && !e.tilt.air && !e.tilt.special },
  precisa: { hit: e => e.tilt && e.tilt.key === 'B' && !e.tilt.air && !e.tilt.special },
  mirar: { hit: e => e.tilt && !e.tilt.air && turned(e) },
  // passe para a parceira: o jogador toca, a parceira toca e o jogador toca de novo (na mesma jogada)
  parceiro: { duo: true, hit: (e, t) => t.seq.includes('mate') && t.seq.indexOf('me') < t.seq.lastIndexOf('mate') },
  cortada: { hit: e => e.tilt && e.tilt.air && e.tilt.key === 'A' && !e.tilt.special },
  noAr: { duo: true, hit: e => e.tilt && e.tilt.air && e.tilt.key === 'B' && !e.tilt.special },
  carrinho: { hit: e => e.kind === 'dive' },
  especial: { fill: true, special: true },
  trocarEspecial: { noServe: true, swap: true },
};
const DEFAULT = {
  licoes: Object.keys(CHECKS).map(id => ({ id, titulo: id, texto: '', repeticoes: 1 })),
  fim: { titulo: 'Tutorial concluído!', texto: '' },
};

export class Tutorial {
  // hud: ícones e painel · makeMatch(duo): partida nova de treino para a lição (devolve a Match)
  // onEnd: chamado no fim (volta ao menu / segue a história)
  constructor(hud, makeMatch, onEnd) {
    Object.assign(this, { hud, makeMatch, onEnd });
    const T = V5.tutorial || DEFAULT;
    this.lessons = (T.licoes || DEFAULT.licoes).filter(l => CHECKS[l.id]);
    this.fim = T.fim || DEFAULT.fim;
    this.el = document.createElement('div');
    this.el.className = 'tut';
    hud.el.appendChild(this.el);
    hud.el.classList.add('tut-on'); // sem placar
    this.i = -1;
    this.nextLesson();
  }
  get lesson() { return this.lessons[this.i]; }
  get check() { return this.lesson ? CHECKS[this.lesson.id] : null; }
  // o jogo para enquanto um cartão está aberto (início, lição concluída, fim)
  get blocking() { return this.phase !== 'play' && this.phase !== 'slow'; }
  // lição concluída: o tempo do jogo (atletas e bola) desacelera suave até parar em "freio" s
  // (src/data/partida5.js → tutorial.freio); depois abre o cartão. main.js multiplica o tempo por isto.
  get timeFactor() {
    if (this.phase === 'slow') return 0.5 * (1 + Math.cos(Math.PI * Math.min(1, this.slowT / this.slowDur)));
    return this.phase === 'done' ? 0 : 1;
  }
  brake() {
    const d = +((V5.tutorial || {}).freio ?? 1.8);
    if (!(d > 0)) { this.phase = 'done'; return; }
    this.phase = 'slow'; this.slowT = 0; this.slowDur = d;
  }

  nextLesson() {
    this.i++;
    this.count = 0; this.moved = 0; this.seq = []; this.trocas = { a: 0, d: 0 };
    if (this.i >= this.lessons.length) { this.phase = 'end'; this.render(); return; }
    const ck = this.check;
    this.match = this.makeMatch(!!ck.duo);
    this.match.holdServe = !!ck.noServe;
    this.pl = this.match.players.find(p => !p.ai);
    this.mate = this.pl ? this.match.players.find(p => p !== this.pl && p.team === this.pl.team) : null;
    this.last = this.pl ? { x: this.pl.x, z: this.pl.z } : null;
    this.phase = 'intro';
    this.render();
  }
  // 5.0: texto da lição (só existe o modo de controle Padrão)
  textOf(L) { return L.texto; }
  // texto com {A} {B}… trocados pelos ícones do controle do jogador 1
  fmt(t, size) {
    return formata(String(t || '')).replace(/{(R2|L2|sel|[ABCDLR])}/g, // 5.0: [b], [cor=…] etc. (editor de textos)
      (_, k) => this.hud.ico(k, 1, size));
  }
  render() {
    const L = this.lesson, ok = this.fmt(`{${OK_KEY}}`, 30);
    const head = (k, n) => `<img src="${portrait('treinador')}" alt=""><div class="tut-who"><b>Treinador Moacir</b><small>${k}</small></div>`;
    if (this.phase === 'end') {
      this.el.className = 'tut tut-card';
      this.el.innerHTML = `<div class="tut-head">${head('Fim do tutorial')}</div>
        <h2>${this.fmt(this.fim.titulo, 32)}</h2><p>${this.fmt(this.fim.texto, 32)}</p>
        <div class="tut-ok">${ok} para sair</div>`;
      return;
    }
    const of = `Lição ${this.i + 1} de ${this.lessons.length}`;
    const reps = Math.max(1, +L.repeticoes || 1);
    if (this.phase === 'intro') {
      this.el.className = 'tut tut-card';
      this.el.innerHTML = `<div class="tut-head">${head(of)}</div>
        <h2>${this.fmt(L.titulo, 32)}</h2><p>${this.fmt(this.textOf(L), 32)}</p>
        <div class="tut-ok">Leu? ${ok} para começar</div>`;
    } else if (this.phase === 'done') {
      this.el.className = 'tut tut-card done';
      this.el.innerHTML = `<div class="tut-head">${head(of)}</div>
        <h2>Muito bem!</h2><p>Lição concluída: <b>${this.fmt(L.titulo, 32)}</b></p>
        <div class="tut-ok">${ok} para ${this.i + 1 < this.lessons.length ? 'a próxima lição' : 'terminar'}</div>`;
    } else {
      // praticando: o texto fica embaixo, menor
      this.el.className = 'tut tut-mini';
      this.el.innerHTML = `<b>${this.fmt(L.titulo, 18)}${reps > 1 ? ` <em>${this.count} / ${reps}</em>` : ''}</b><p>${this.fmt(this.textOf(L), 20)}</p>${this.check.swap ? this.especiaisHTML() : ''}`;
    }
  }
  // 5.2: os dois especiais do jogador agora (ataque e defesa); o que acabou de trocar aparece em destaque
  especiaisHTML() {
    const sp = (this.pl && this.pl.tiltSp) || {}, defs = (TILT.data && TILT.data.specialDefs) || {};
    const um = (k, tecla, rot) => { const id = sp[k + '1'] || sp[k + '2'];
      return `<span class="tut-spi ${this.trocou === k ? 'novo' : ''} ${this.trocas[k] ? 'ok' : ''}">${this.hud.ico(tecla, 1, 20)} ${rot}: <strong>${(id && defs[id] && defs[id].name) || id || 'nenhum'}</strong>${this.trocas[k] ? ' ✔' : ''}</span>`; };
    return `<div class="tut-sp">${um('a', 'L2', 'Ataque')}${um('d', 'R2', 'Defesa')}</div>`;
  }
  // um acerto da lição; completou as repetições: lição concluída
  score() {
    this.count++;
    if (this.count >= Math.max(1, +this.lesson.repeticoes || 1)) { this.brake(); this.hud.pop('ISSO!', 'good'); }
    else this.hud.pop('ISSO!', 'good');
    this.render();
  }
  // pausa → "Pular esta lição"
  skip() {
    if (this.phase === 'play' || this.phase === 'intro' || this.phase === 'slow') { this.phase = 'done'; this.render(); }
  }
  // cartão aberto: o botão de confirmar avança (o jogo está parado)
  input(ports) {
    const p = ports[1] || Object.values(ports)[0];
    if (!p || !p.pressed(OK_KEY)) return;
    if (this.phase === 'intro') { this.phase = 'play'; this.render(); }
    else if (this.phase === 'done') this.nextLesson();
    else if (this.phase === 'end') { this.close(); this.onEnd(); }
  }
  onEvent(e) {
    if (this.phase !== 'play' || !this.pl) return;
    const ck = this.check;
    if (e.type === 'point' || e.type === 'serve') this.seq = [];
    if (e.type === 'hit' && e.player && e.player.team !== this.pl.team) this.seq = []; // a bola passou: jogada nova
    else if (e.type === 'hit' && e.player && e.player.team === this.pl.team) {
      this.seq.push(e.player === this.pl ? 'me' : e.player === this.mate ? 'mate' : 'other');
      if (e.player === this.pl && ck.hit && ck.hit(e, this)) { this.seq = []; this.score(); }
    } else if (e.type === 'special' && e.player === this.pl && ck.special) this.score();
    else if (e.type === 'spSwap' && e.player === this.pl && ck.swap) {
      const outro = e.kind === 'a' ? 'd' : 'a';
      this.trocou = e.kind;
      if (this.trocas[e.kind] <= this.trocas[outro]) { this.trocas[e.kind]++; this.score(); } else this.render();
    }
  }
  update(dt) {
    const ck = this.check, pl = this.pl;
    if (this.phase === 'slow') { // desacelerando: terminou o freio, abre o cartão de lição concluída
      this.slowT += dt;
      if (this.slowT >= this.slowDur) { this.phase = 'done'; this.render(); }
      return;
    }
    if (this.phase !== 'play' || !ck) return;
    if (pl && this.last) { this.moved += Math.hypot(pl.x - this.last.x, pl.z - this.last.z); this.last = { x: pl.x, z: pl.z }; }
    if (ck.moved && this.moved > ck.moved) this.score();
    // especial: a barra fica cheia até sair o especial
    if (ck.fill && pl && pl.meter < SPECIAL.max) pl.meter = SPECIAL.max;
  }
  close() { this.el.remove(); this.hud.el.classList.remove('tut-on'); }
}
