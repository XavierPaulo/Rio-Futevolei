// Efeitos sonoros sintetizados (placeholder até termos a trilha e os sons finais).
// 5.0: alguns sons podem vir de arquivo (src/data/musica.js → efeitos; editor docs/editor-musica.html).
// 5.0: cada som tem volume e pan próprios (efeitos.<som>.volume / .pan) e todos passam pelo volume geral dos
// efeitos (volumeEfeitos); qualquer som pode ser trocado por MP3, WAV, OGG ou MIDI (editor docs/editor-sons.html).
import MUSICA from './data/musica.js';
import { decodeAudio } from './midi.js';
export class Sfx {
  // 5.0: opts.dados / opts.base: o editor de sons usa a mesma classe para ouvir os sons com os dados ainda não gravados
  constructor(opts = {}) { this.ctx = null; this.dados = opts.dados || MUSICA; this.base = opts.base || ''; this.buses = {}; this.masters = { ambiente: 1, musica: 1, efeitos: 1 }; }

  // 5.2: os 3 masters do jogador (Configurações → Áudio: Ambiente, Música, Efeitos; 0 a 1). Cada som vai para o master
  // escolhido no editor de sons (efeitos.<som>.master, climas/ambiente.<som>.master; sem o campo: efeitos → 'efeitos',
  // clima e ambiente → 'ambiente').
  setMasters(m = {}) {
    Object.assign(this.masters, m);
    if (this.mix) for (const k of Object.keys(this.mix)) this.mix[k].gain.value = Math.max(0, Math.min(1, this.masters[k] ?? 1));
  }
  mixOf(tipo) {
    const k = ['ambiente', 'musica', 'efeitos'].includes(tipo) ? tipo : 'efeitos';
    this.mix = this.mix || {};
    if (!this.mix[k] || this.mix[k].context !== this.ctx) {
      const g = this.ctx.createGain(); g.gain.value = Math.max(0, Math.min(1, this.masters[k] ?? 1));
      g.connect(this.master); this.mix[k] = g;
    }
    return this.mix[k];
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = Math.max(0, Math.min(1, this.dados.volumeEfeitos ?? 0.6)); // 5.0: volume geral dos efeitos
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.loadFiles();
      this.syncClima(); // 5.2: o clima pode ter começado antes do som ser liberado
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  // 5.2: som do clima — enquanto um clima está ativo na partida, o som dele toca em looping (src/data/musica.js →
  // climas.<clima>: arquivo, ligada, volume, pan; fadeClima = segundos de entrada/saída). Com dois climas (ex.: chuva
  // e vento), os dois tocam juntos. Passa pelo volume geral dos efeitos. Editor: docs/editor-sons.html → Clima.
  // 5.2: ambiente (ambiente.geral = Ambiente geral, ambiente.burburinho = Burburinho): tocam em looping em toda partida
  // (não na partida de fundo dos menus), com volume × porClima.<normal|chuva|vento|sol> (normal = sem clima; com dois
  // climas juntos, a média dos dois).
  clima(list = [], ambiente = true) { this.climaAtivo = [...list]; this.ambienteAtivo = !!ambiente; this.syncClima(); }
  syncClima() {
    if (!this.ctx) return;
    const cfg = this.dados.climas || {}, amb = this.dados.ambiente || {};
    const fade = Math.max(0, +(this.dados.fadeClima ?? 1) || 0);
    const t = this.ctx.currentTime;
    const usa = f => f && f.ligada !== false && f.arquivo;
    const vol = f => Math.max(0, Math.min(1, f.volume ?? 1));
    const want = {}; // chave → { f, vol }
    const ativos = this.climaAtivo || [];
    for (const k of ativos) if (usa(cfg[k])) want['clima:' + k] = { f: cfg[k], vol: vol(cfg[k]) };
    if (this.ambienteAtivo && ativos !== undefined) {
      const chaves = ativos.length ? ativos : ['normal'];
      for (const [k, f] of Object.entries(amb)) {
        if (!usa(f)) continue;
        const pc = f.porClima || {};
        const fator = chaves.reduce((a, c) => a + Math.max(0, Math.min(1, pc[c] ?? 1)), 0) / chaves.length;
        if (fator > 0) want['amb:' + k] = { f, vol: vol(f) * fator };
      }
    }
    this.loops = this.loops || {};
    for (const [k, l] of Object.entries(this.loops)) {
      const w = want[k];
      if (w && l.arquivo === w.f.arquivo) { // continua: só ajusta o volume (outro clima)
        if (Math.abs(l.vol - w.vol) > 1e-3) { l.vol = w.vol; if (l.src) { l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(l.g.gain.value, t); l.g.gain.linearRampToValueAtTime(w.vol, t + Math.max(0.01, fade)); } }
        continue;
      }
      delete this.loops[k]; // sai num fade e para
      l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(l.g.gain.value, t); l.g.gain.linearRampToValueAtTime(0, t + fade);
      if (l.src) { try { l.src.stop(t + fade + 0.05); } catch (_) {} }
      setTimeout(() => { try { l.out.disconnect(); } catch (_) {} }, (fade + 0.2) * 1000);
    }
    for (const [k, w] of Object.entries(want)) if (!this.loops[k]) this.startLoop(k, w.f, w.vol, fade);
  }
  startLoop(k, f, vol, fade) {
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0;
    let out = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, f.pan ?? 0)); g.connect(p); out = p; }
    out.connect(this.mixOf(f.master || 'ambiente')); // 5.2: master do jogador
    const l = this.loops[k] = { g, out, src: null, arquivo: f.arquivo, vol };
    this.climaBufs = this.climaBufs || {};
    const url = this.base + f.arquivo;
    const p = this.climaBufs[url] = this.climaBufs[url] || fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => decodeAudio(c, b));
    p.then(buf => {
      if (this.loops[k] !== l || this.ctx !== c) return; // já acabou enquanto carregava
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g);
      const t = c.currentTime;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l.vol, t + Math.max(0.01, fade));
      src.start(); l.src = src;
    }).catch(() => { delete this.climaBufs[url]; });
  }

  // 5.0: carrega os sons de arquivo (src/data/musica.js → efeitos); sem arquivo ou com erro, fica o sintetizado
  loadFiles() {
    this.files = {};
    this.loading = {}; // 5.0: promessa de cada som ainda carregando (Versus e apito de início tocam assim que chegar)
    const ef = this.dados.efeitos || {};
    for (const [k, f] of Object.entries(ef)) {
      if (!f || f.ligada === false || !f.arquivo) continue;
      this.loading[k] = fetch(this.base + f.arquivo).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => decodeAudio(this.ctx, b)) // 5.0: MP3, WAV, OGG ou MIDI (src/midi.js)
        .then(buf => { this.files[k] = { buf }; })
        .catch(() => {});
    }
  }

  // 5.0: "canal" de cada som (volume e pan de efeitos.<k>), ligado no volume geral dos efeitos
  bus(k) {
    if (this.buses[k] && this.buses[k].context === this.ctx) return this.buses[k];
    const f = (this.dados.efeitos || {})[k] || {};
    const g = this.ctx.createGain(); g.gain.value = Math.max(0, Math.min(1, f.volume ?? 1));
    let out = g;
    if (this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, f.pan ?? 0));
      g.connect(p); out = p;
    }
    out.connect(this.mixOf(f.master || 'efeitos')); // 5.2: master do jogador
    return (this.buses[k] = g);
  }

  // 5.0: editor de sons: ouvir um som com os dados atuais (espera os arquivos carregarem)
  async preview(ev) {
    this.unlock();
    await Promise.all(Object.values(this.loading || {}));
    this.onEvent(ev, { demo: false });
  }

  // 5.0: range de tom (efeitos.<som>.variacaoTom, em semitons): cada vez que toca, um tom sorteado entre −x e +x.
  // 0 ou sem o campo = não lê nada (fator 1, som original). Editor: docs/editor-sons.html → Editar.
  tomSorteado(k) {
    const x = +(((this.dados.efeitos || {})[k] || {}).variacaoTom) || 0;
    if (!(x > 0)) return 1;
    return Math.pow(2, (Math.random() * 2 - 1) * Math.min(x, 24) / 12);
  }

  // toca um som de arquivo; false = não carregou (usa o sintetizado)
  // (late = ainda carregando: toca quando chegar)
  playFile(k, late = false, mult = 1) {
    const f = this.files && this.files[k];
    if (!f) {
      if (late && this.loading && this.loading[k]) { this.loading[k].then(() => this.playFile(k, false, mult)); return true; }
      return false;
    }
    const src = this.ctx.createBufferSource(); src.buffer = f.buf;
    const tom = this.tomSorteado(k); if (tom !== 1) src.playbackRate.value = tom; // 5.0: range de tom
    const g = this.ctx.createGain(); g.gain.value = mult;
    src.connect(g).connect(this.bus(k)); // 5.0: volume e pan do som
    src.start();
    return src;
  }

  env(node, t, a, peak, dur) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + a);
    node.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  noiseBurst(dur, freq, type, peak, sweepTo, out = this.master) {
    const c = this.ctx, t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noise;
    const m = this.tomMult || 1; // 5.0: range de tom do som sintetizado
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq * m, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo * m, t + dur);
    const g = c.createGain(); this.env(g, t, 0.005, peak, dur);
    src.connect(f).connect(g).connect(out);
    src.start(t); src.stop(t + dur + 0.05);
  }

  tone(freq, dur, type, peak, toFreq, delay = 0, out = this.master) {
    const c = this.ctx, t = c.currentTime + delay;
    const m = this.tomMult || 1; // 5.0: range de tom do som sintetizado
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq * m, t);
    if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq * m, t + dur);
    const g = c.createGain(); this.env(g, t, 0.005, peak, dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  }

  onEvent(e, match) {
    if (!this.ctx) return;
    const real = !(match && match.demo); // 5.0: apitos só na partida de verdade (a de fundo fica como antes)
    // 5.0: cada som sai pelo seu canal (volume e pan em efeitos.<som>); com arquivo ligado, toca o arquivo no lugar do sintetizado
    // 5.0: out(k) também sorteia o tom do sintetizado desse som (range de tom; 0 = fator 1)
    this.tomMult = 1;
    const out = k => { this.tomMult = this.tomSorteado(k); return this.bus(k); };
    switch (e.type) {
      case 'hit': {
        const p = Math.min(1, (e.speed || 8) / 20);
        if (this.playFile('golpe', false, 0.6 + p * 0.4)) break;
        const o = out('golpe');
        this.tone(200 + p * 60, 0.13, 'sine', 0.5 + p * 0.4, 55, 0, o);
        this.noiseBurst(0.06, 1400, 'lowpass', 0.25 + p * 0.3, null, o);
        break;
      }
      case 'special': {
        if (e.tipo === 'ataque' && this.playFile('especialAtaque')) break; // 5.0: especial de ataque com som de arquivo
        if (e.tipo === 'defesa' && this.playFile('especialDefesa')) break; // 5.0: especial de defesa com som de arquivo
        const o = out(e.tipo === 'defesa' ? 'especialDefesa' : 'especialAtaque');
        this.noiseBurst(0.6, 300, 'bandpass', 0.6, 4000, o);
        this.tone(90, 0.5, 'sawtooth', 0.25, 40, 0, o);
        break;
      }
      case 'net': if (!this.playFile('rede')) this.noiseBurst(0.25, 500, 'lowpass', 0.4, null, out('rede')); break;
      case 'land': if (!this.playFile('bolaAreia')) this.noiseBurst(0.18, 700, 'lowpass', 0.5, null, out('bolaAreia')); break;
      case 'choqueCarrinho': { // 5.2: os dois parceiros de carrinho se chocam
        if (this.playFile('choqueCarrinho')) break;
        const o = out('choqueCarrinho');
        this.tone(140, 0.22, 'sine', 0.7, 45, 0, o);
        this.noiseBurst(0.12, 1800, 'lowpass', 0.45, 400, o);
        this.noiseBurst(0.35, 700, 'lowpass', 0.3, 200, o);
        break;
      }
      case 'dive': if (!this.playFile('carrinho')) this.noiseBurst(0.3, 900, 'lowpass', 0.3, 300, out('carrinho')); break;
      case 'point': {
        // 5.0: apito de ponto (src/data/musica.js → efeitos.apitoPonto); no ponto final o 'over' troca pelo de fim
        if (real && (this.pointSrc = this.playFile('apitoPonto'))) break;
        const o = out('apitoPonto');
        this.tone(2600, 0.12, 'square', 0.07, null, 0, o);
        this.tone(2900, 0.28, 'square', 0.07, null, 0.13, o);
        break;
      }
      case 'swap': {
        if (this.playFile('trocaLado')) break;
        const o = out('trocaLado');
        this.tone(2600, 0.1, 'square', 0.07, null, 0, o);
        this.tone(2600, 0.1, 'square', 0.07, null, 0.16, o);
        this.tone(2900, 0.3, 'square', 0.07, null, 0.32, o);
        break;
      }
      case 'select': if (!this.playFile('menuCursor', false, e.vol ?? 1)) this.tone(660, 0.07, 'square', 0.06 * (e.vol ?? 1), null, 0, out('menuCursor')); break;
      case 'deny': if (!this.playFile('menuNegado')) this.tone(160, 0.15, 'sawtooth', 0.12, null, 0, out('menuNegado')); break;
      case 'vs': {
        if (this.playFile('versusImpacto')) break;
        const o = out('versusImpacto');
        this.noiseBurst(0.5, 200, 'bandpass', 0.5, 3000, o);
        this.tone(110, 0.6, 'sawtooth', 0.2, 55, 0, o);
        break;
      }
      case 'switch': if (!this.playFile('trocaAtleta')) this.tone(880, 0.06, 'triangle', 0.08, null, 0, out('trocaAtleta')); break;
      case 'formation': {
        if (this.playFile('formacao')) break;
        const o = out('formacao');
        this.tone(520, 0.08, 'triangle', 0.1, null, 0, o); this.tone(780, 0.08, 'triangle', 0.1, null, 0.08, o);
        break;
      }
      // 5.0: apito de início (a partida espera ele para liberar o saque), apito de fim e som da tela Versus
      case 'apitoInicio': this.playFile('apitoInicio', true); break;
      case 'over':
        if (!real) break;
        if (this.pointSrc && this.pointSrc.stop) { try { this.pointSrc.stop(); } catch (_) {} }
        this.pointSrc = null;
        this.playFile('apitoFim');
        break;
      case 'versus': this.playFile('versus', true); break;
      case 'charge': if (!this.playFile('cargaEspecial')) this.tone(300, 0.25, 'triangle', 0.2, 1200, 0, out('cargaEspecial')); break;
    }
  }
}
