// 5.0: música dos menus (src/data/musica.js, editor docs/editor-musica.html).
// Toda vez que o jogo é aberto toca a música tema (abertura), desde a primeira tela até a partida começar
// (stop() some num fade; começa a sumir quando aparece a tela Versus). Depois de uma partida, ao voltar aos menus, toca uma das músicas de menus
// (sorteada; lista vazia = menus sem música depois da partida).
// O navegador pode bloquear som antes do primeiro clique ou tecla: nesse caso a música fica parada no
// início e começa no primeiro toque (por isso a tema sempre começa do começo).
// 5.0: cada música tem volume (multiplica o volume geral) e pan próprios, e pode ser MP3, WAV, OGG ou MIDI (src/midi.js).
import MUSICA from './data/musica.js';
import { decodeAudio } from './midi.js';

export class Music {
  constructor() { this.ctx = null; this.state = 'idle'; this.kind = null; this.serial = 0; this.masters = { ambiente: 1, musica: 1, efeitos: 1 }; } // idle | loading | playing | done

  // 5.2: masters do jogador (Configurações → Áudio); cada música vai para o seu (song.master; padrão 'musica')
  setMasters(m = {}) {
    Object.assign(this.masters, m);
    if (this.gain && this.song && (this.state === 'playing' || this.state === 'loading')) this.gain.gain.value = this.volumeOf(this.song);
  }
  volumeOf(song) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    return cl(MUSICA.volume ?? 0.7, 0, 1) * cl(song.volume ?? 1, 0, 1) * cl(this.masters[song.master || 'musica'] ?? 1, 0, 1);
  }

  boot() {
    // não toca dentro de páginas que mostram o jogo num quadro (teaser, teste de telas) nem na gravação do teaser
    const q = new URLSearchParams(location.search);
    if (window.top !== window || q.has('teaser') || q.has('demo')) { this.state = 'off'; return; }
    const ab = MUSICA.abertura || {};
    this.play(ab.ligada !== false && ab.arquivo ? ab : null, 'tema');
  }

  // depois de uma partida, de volta aos menus: outra música (uma das músicas de menus)
  afterMatch() {
    if (this.state === 'off') return;
    const list = (MUSICA.menus || []).filter(m => m && m.ligada !== false && m.arquivo);
    this.play(list.length ? list[Math.floor(Math.random() * list.length)] : null, 'menus');
  }

  play(song, kind) { // song: { arquivo, volume, pan } (5.0)
    this.kind = kind;
    const file = song && song.arquivo;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!file || !AC) { this.state = 'done'; return; }
    const id = ++this.serial;
    this.state = 'loading';
    this.ctx = new AC();
    this.gain = this.ctx.createGain();
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    this.song = song;
    this.gain.gain.value = this.volumeOf(song); // 5.0: volume geral × volume da música (5.2: × master do jogador)
    if (this.ctx.createStereoPanner) { // 5.0: pan da música
      const pan = this.ctx.createStereoPanner(); pan.pan.value = cl(song.pan ?? 0, -1, 1);
      this.gain.connect(pan).connect(this.ctx.destination);
    } else this.gain.connect(this.ctx.destination);
    if (!this.kick) { // som bloqueado pelo navegador: libera no primeiro clique/tecla
      this.kick = () => this.unlock();
      addEventListener('pointerdown', this.kick, true);
      addEventListener('keydown', this.kick, true);
    }
    const ctx = this.ctx;
    fetch(file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => decodeAudio(ctx, b)) // 5.0: MP3, WAV, OGG ou MIDI
      .then(buf => {
        if (id !== this.serial || this.state !== 'loading') return; // a partida já começou
        this.src = ctx.createBufferSource();
        this.src.buffer = buf;
        this.src.loop = MUSICA.repetir !== false;
        this.src.connect(this.gain);
        this.src.start(); // com o som ainda bloqueado, fica parada no início até o primeiro clique/tecla
        this.state = 'playing';
        this.unlock();
      })
      .catch(() => { if (id === this.serial) this.state = 'done'; });
  }

  unlock() {
    if (this.ctx && (this.state === 'playing' || this.state === 'loading') && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  // a partida começou: some num fade
  stop() {
    if (this.state === 'off' || this.state === 'done' || this.state === 'stopped') { if (this.state === 'done') this.state = 'stopped'; return; }
    const was = this.state;
    this.state = 'stopped';
    const c = this.ctx;
    if (was !== 'playing') { c.close().catch(() => {}); return; }
    const t = c.currentTime, fade = Math.max(0.05, MUSICA.fade ?? 1.5);
    this.gain.gain.cancelScheduledValues(t);
    this.gain.gain.setValueAtTime(this.gain.gain.value, t);
    this.gain.gain.linearRampToValueAtTime(0, t + fade);
    this.src.stop(t + fade + 0.05);
    setTimeout(() => c.close().catch(() => {}), (fade + 0.3) * 1000);
  }

  get stoppedByMatch() { return this.state === 'stopped'; }
}
