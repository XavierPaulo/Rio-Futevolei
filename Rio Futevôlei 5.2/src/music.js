// 5.0: música dos menus (src/data/musica.js, editor docs/editor-musica.html).
// Toda vez que o jogo é aberto toca a música tema (abertura), desde a primeira tela até a partida começar
// (stop() some num fade; começa a sumir quando aparece a tela Versus). Depois de uma partida, ao voltar aos menus, toca uma das músicas de menus
// (sorteada; lista vazia = menus sem música depois da partida).
// O navegador pode bloquear som antes do primeiro clique ou tecla: nesse caso a música fica parada no
// início e começa no primeiro toque (por isso a tema sempre começa do começo).
// 5.0: cada música tem volume (multiplica o volume geral) e pan próprios, e pode ser MP3, WAV, OGG ou MIDI (src/midi.js).
import MUSICA from './data/musica.js';
import { decodeAudio } from './midi.js';

// 5.2: o jogo dentro de um quadro de uma página do próprio jogo (teaser, teste de telas, editores) fica sem música;
// num quadro de outro site (o itch.io mostra o jogo num iframe de outro domínio) a música toca normalmente.
function quadroInterno() {
  if (window.top === window) return false;
  try { return window.top.location.origin === location.origin; } catch (_) { return false; } // outro domínio: o navegador bloqueia a leitura
}

// 5.2: no executável do Evento (endereço com ?exe) a música dos menus e a rádio tocam em fluxo, como um player
// (elemento <audio> ligado no Web Audio), em vez de abrir a faixa inteira na memória (~80 MB por música de 3,5 min);
// volume, pan, fades e masters continuam iguais. MIDI, ou arquivo que não abrir assim, volta ao jeito de sempre.
const FLUXO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('exe');

// fonte pronta para tocar: AudioBufferSourceNode (jeito de sempre) ou um objeto com a mesma cara (loop, connect,
// start, stop(t), onended) por cima de um <audio>; liberar() solta o que não chegou a tocar
function abreFonte(ctx, url) {
  const buffer = () => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b => decodeAudio(ctx, b))
    .then(buf => { const s = ctx.createBufferSource(); s.buffer = buf; s.liberar = () => {}; return s; });
  if (!FLUXO || /\.midi?$/i.test(url)) return buffer();
  return new Promise((ok, falha) => {
    const el = new Audio();
    el.preload = 'auto';
    const fim = () => { el.oncanplay = el.onerror = null; };
    el.oncanplay = () => { fim(); ok(el); };
    el.onerror = () => { fim(); falha(new Error('audio')); };
    el.src = url;
  }).then(el => {
    const node = ctx.createMediaElementSource(el);
    let parado = false, timer = 0;
    const solta = () => { parado = true; clearTimeout(timer); el.pause(); el.removeAttribute('src'); el.load(); try { node.disconnect(); } catch (_) {} };
    const fonte = {
      get loop() { return el.loop; }, set loop(v) { el.loop = !!v; },
      set onended(f) { el.onended = f ? () => { if (!parado) f(); } : null; },
      connect(d) { node.connect(d); return d; },
      start() { // com o som ainda bloqueado, espera liberar (como a fonte de sempre, que fica parada no início)
        const vai = () => { if (!parado) el.play().catch(() => {}); };
        if (ctx.state === 'running') vai();
        else ctx.addEventListener('statechange', function h() { if (ctx.state === 'running') { ctx.removeEventListener('statechange', h); vai(); } });
      },
      stop(t) { clearTimeout(timer); timer = setTimeout(solta, Math.max(0, ((t ?? ctx.currentTime) - ctx.currentTime) * 1000)); },
      liberar: solta,
    };
    return fonte;
  }, () => buffer());
}

export class Music {
  constructor() { this.ctx = null; this.state = 'idle'; this.kind = null; this.serial = 0; this.masters = { ambiente: 1, musica: 1, efeitos: 1 }; this.level = 1; } // idle | loading | playing | done

  // 5.2: masters do jogador (Configurações → Áudio); cada música vai para o seu (song.master; padrão 'musica')
  setMasters(m = {}) {
    Object.assign(this.masters, m);
    if (this.gain && this.song && (this.state === 'playing' || this.state === 'loading')) this.gain.gain.value = this.volumeOf(this.song) * this.level;
  }
  volumeOf(song) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    return cl(MUSICA.volume ?? 0.7, 0, 1) * cl(song.volume ?? 1, 0, 1) * cl(this.masters[song.master || 'musica'] ?? 1, 0, 1);
  }

  boot() {
    // não toca dentro de páginas que mostram o jogo num quadro (teaser, teste de telas) nem na gravação do teaser
    const q = new URLSearchParams(location.search);
    if (quadroInterno() || q.has('teaser') || q.has('demo')) { this.state = 'off'; return; }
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
    this.gain.gain.value = this.volumeOf(song) * this.level; // 5.2: × level (0 = emudecida, música dos menus durante a partida)
    // 5.0: volume geral × volume da música (5.2: × master do jogador)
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
    abreFonte(ctx, file) // 5.0: MP3, WAV, OGG ou MIDI (5.2: em fluxo no executável)
      .then(src => {
        if (id !== this.serial || this.state !== 'loading') { src.liberar(); return; } // a partida já começou
        this.src = src;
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

  // 5.2: música dos menus na pausa técnica (src/data/musica.js → menusNaPausa; editor de sons → Rádio das partidas).
  // Ligado: a música dos menus nunca para, só emudece. Na tela Versus / no começo da partida, mute(): a tema some
  // como antes (stop) e já começa, muda, uma das músicas de menus (sorteada); uma música de menus que já tocava só
  // some num fade (fade, o mesmo do Versus) e continua tocando. unmute(): volta num fade (pausa técnica e de volta
  // aos menus). A tema nunca volta. Desligado (false): o jeito antigo (stop + afterMatch).
  get naPausa() { return MUSICA.menusNaPausa !== false; }
  mute() {
    if (this.state === 'off') return;
    if (this.kind !== 'menus') {
      this.stop();
      const list = (MUSICA.menus || []).filter(m => m && m.ligada !== false && m.arquivo);
      this.level = 0;
      this.play(list.length ? list[Math.floor(Math.random() * list.length)] : null, 'menus');
      return;
    }
    this.fadeTo(0);
  }
  unmute() {
    if (this.state === 'off' || this.kind !== 'menus') return;
    this.fadeTo(1);
  }
  fadeTo(level) {
    if (this.level === level) return;
    this.level = level;
    if (!this.gain || !this.song || !(this.state === 'playing' || this.state === 'loading')) return;
    const t = this.ctx.currentTime, g = this.gain.gain, fade = Math.max(0.05, MUSICA.fade ?? 1.5);
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(this.volumeOf(this.song) * level, t + fade);
  }
}

// 5.2: rádio das partidas (src/data/musica.js → partida, radio; editor de sons → Músicas → Rádio das partidas).
// Durante a partida de verdade (não na de fundo dos menus) toca uma música da lista, sorteada; acabou, espera
// radio.intervalo s e sorteia outra (sem repetir a última quando há mais de uma). stop() some num fade (radio.fade).
// Volume = volume geral das músicas × volume da música × master do jogador (song.master; padrão 'musica').
export class Radio {
  constructor() { this.ctx = null; this.on = false; this.serial = 0; this.last = null; this.ducked = false; this.masters = { ambiente: 1, musica: 1, efeitos: 1 }; }
  lista() {
    const R = MUSICA.radio || {};
    if (R.ligada === false) return [];
    return (MUSICA.partida || []).filter(m => m && m.ligada !== false && m.arquivo);
  }
  volumeOf(song) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    return cl(MUSICA.volume ?? 0.7, 0, 1) * cl(song.volume ?? 1, 0, 1) * cl(this.masters[song.master || 'musica'] ?? 1, 0, 1);
  }
  setMasters(m = {}) {
    Object.assign(this.masters, m);
    if (this.gain && this.song) this.gain.gain.value = this.ducked ? 0 : this.volumeOf(this.song);
  }
  // 5.2: música dos menus na pausa técnica — on: a rádio some num fade (radio.fade) sem parar (a música segue
  // andando e, se acabar, a próxima começa muda); off: volta num fade, do ponto onde está
  duck(on) {
    on = !!on;
    if (this.ducked === on) return;
    this.ducked = on;
    if (!this.on || !this.ctx || !this.gain || !this.song) return;
    const t = this.ctx.currentTime, g = this.gain.gain, fade = Math.max(0.05, +((MUSICA.radio || {}).fade ?? 1.5));
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? 0 : this.volumeOf(this.song), t + fade);
  }
  start() {
    if (this.on) return;
    const q = new URLSearchParams(location.search);
    if (quadroInterno() || q.has('teaser') || q.has('demo')) return;
    if (!this.lista().length) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.on = true;
    this.ctx = new AC();
    this.next();
  }
  next() {
    if (!this.on) return;
    const list = this.lista();
    if (!list.length) return;
    let opts = list.length > 1 ? list.filter(m => m !== this.last) : list;
    const song = opts[Math.floor(Math.random() * opts.length)];
    this.last = song;
    const id = ++this.serial, ctx = this.ctx;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    abreFonte(ctx, song.arquivo) // 5.2: em fluxo no executável
      .then(src => {
        if (id !== this.serial || !this.on || this.ctx !== ctx) { src.liberar(); return; }
        const gain = ctx.createGain(); gain.gain.value = this.ducked ? 0 : this.volumeOf(song);
        let out = gain;
        if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = cl(song.pan ?? 0, -1, 1); gain.connect(p); out = p; }
        out.connect(ctx.destination);
        src.connect(gain);
        src.onended = () => {
          if (id !== this.serial || !this.on) return;
          try { out.disconnect(); } catch (_) {}
          src.liberar(); // 5.2: solta o <audio> da música que acabou (em fluxo)
          this.timer = setTimeout(() => this.next(), Math.max(0, +((MUSICA.radio || {}).intervalo ?? 1)) * 1000);
        };
        this.gain = gain; this.src = src; this.song = song;
        src.start();
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      })
      .catch(() => { // arquivo com problema: tenta outra daqui a pouco
        if (id === this.serial && this.on) this.timer = setTimeout(() => this.next(), 1000);
      });
  }
  // a partida acabou (ou saiu dela): some num fade
  stop() {
    if (!this.on) return;
    this.on = false; this.serial++; this.ducked = false;
    clearTimeout(this.timer);
    const c = this.ctx, g = this.gain, src = this.src;
    this.ctx = null; this.gain = null; this.src = null; this.song = null;
    if (!c) return;
    const fade = Math.max(0.05, +((MUSICA.radio || {}).fade ?? 1.5));
    if (g && src) {
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade);
      try { src.onended = null; src.stop(t + fade + 0.05); } catch (_) {}
    }
    setTimeout(() => c.close().catch(() => {}), (fade + 0.3) * 1000);
  }
}
