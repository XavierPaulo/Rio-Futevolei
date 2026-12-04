// 5.0: música dos menus (src/data/musica.js, editor docs/editor-musica.html). Começa com a abertura do
// jogo e vai até a partida começar (stop() some num fade e não volta mais nesta vez que o jogo foi aberto).
// Na primeira vez que o jogo roda neste navegador toca a abertura; nas outras, uma das músicas de menus
// (sorteada; lista vazia = sem música). O navegador só deixa tocar som depois de um clique ou tecla:
// até lá a música espera e começa no primeiro toque.
import MUSICA from './data/musica.js';

export const ABERTURA_KEY = 'rio-futevolei.abertura-tocada';

export class Music {
  constructor() { this.ctx = null; this.state = 'idle'; this.isAbertura = false; } // idle | loading | playing | done

  boot() {
    // não toca dentro de páginas que mostram o jogo num quadro (teaser, teste de telas) nem na gravação do teaser
    const q = new URLSearchParams(location.search);
    if (window.top !== window || q.has('teaser') || q.has('demo')) { this.state = 'done'; return; }
    let first = false;
    try { first = !localStorage.getItem(ABERTURA_KEY); } catch { /* sem armazenamento: trata como não sendo a primeira */ }
    const ab = MUSICA.abertura || {};
    let file = null;
    if (first && ab.ligada !== false && ab.arquivo) { file = ab.arquivo; this.isAbertura = true; }
    else {
      const list = (MUSICA.menus || []).filter(m => m && m.ligada !== false && m.arquivo);
      if (list.length) file = list[Math.floor(Math.random() * list.length)].arquivo;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!file || !AC) { this.state = 'done'; return; }
    this.state = 'loading';
    this.ctx = new AC();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = Math.max(0, Math.min(1, MUSICA.volume ?? 0.7));
    this.gain.connect(this.ctx.destination);
    this.ctx.onstatechange = () => this.markHeard();
    const kick = () => this.unlock();
    addEventListener('pointerdown', kick, true);
    addEventListener('keydown', kick, true);
    fetch(file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => this.ctx.decodeAudioData(b))
      .then(buf => {
        if (this.state !== 'loading') return; // a partida já começou
        this.src = this.ctx.createBufferSource();
        this.src.buffer = buf;
        this.src.loop = MUSICA.repetir !== false;
        this.src.connect(this.gain);
        this.src.start(); // com o som ainda bloqueado, fica parada no início até o primeiro clique/tecla
        this.state = 'playing';
        this.unlock();
        this.markHeard();
      })
      .catch(() => { this.state = 'done'; });
  }

  unlock() {
    if (this.ctx && this.state !== 'done' && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  // a abertura conta como ouvida quando o som começa de verdade
  markHeard() {
    if (!this.isAbertura || this.state !== 'playing' || this.ctx.state !== 'running') return;
    this.isAbertura = false;
    try { localStorage.setItem(ABERTURA_KEY, '1'); } catch { /* ignora */ }
  }

  // a partida começou: some num fade
  stop() {
    if (this.state === 'done') return;
    const was = this.state;
    this.state = 'done';
    if (was !== 'playing') return;
    const c = this.ctx, t = c.currentTime, fade = Math.max(0.05, MUSICA.fade ?? 1.5);
    this.gain.gain.cancelScheduledValues(t);
    this.gain.gain.setValueAtTime(this.gain.gain.value, t);
    this.gain.gain.linearRampToValueAtTime(0, t + fade);
    this.src.stop(t + fade + 0.05);
    setTimeout(() => c.close().catch(() => {}), (fade + 0.3) * 1000);
  }
}
