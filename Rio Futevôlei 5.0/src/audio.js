// Efeitos sonoros sintetizados (placeholder até termos a trilha e os sons finais).
// 5.0: alguns sons podem vir de arquivo (src/data/musica.js → efeitos; editor docs/editor-musica.html).
import MUSICA from './data/musica.js';
export class Sfx {
  constructor() { this.ctx = null; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.loadFiles();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  // 5.0: carrega os sons de arquivo (src/data/musica.js → efeitos); sem arquivo ou com erro, fica o sintetizado
  loadFiles() {
    this.files = {};
    this.loading = {}; // 5.0: promessa de cada som ainda carregando (Versus e apito de início tocam assim que chegar)
    const ef = MUSICA.efeitos || {};
    for (const [k, f] of Object.entries(ef)) {
      if (!f || f.ligada === false || !f.arquivo) continue;
      this.loading[k] = fetch(f.arquivo).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => this.ctx.decodeAudioData(b))
        .then(buf => { this.files[k] = { buf, vol: Math.max(0, Math.min(1, f.volume ?? 1)) }; })
        .catch(() => {});
    }
  }

  // toca um som de arquivo; false = não carregou (usa o sintetizado)
  // (late = ainda carregando: toca quando chegar)
  playFile(k, late = false) {
    const f = this.files && this.files[k];
    if (!f) {
      if (late && this.loading && this.loading[k]) { this.loading[k].then(() => this.playFile(k)); return true; }
      return false;
    }
    const src = this.ctx.createBufferSource(); src.buffer = f.buf;
    const g = this.ctx.createGain(); g.gain.value = f.vol;
    src.connect(g).connect(this.master);
    src.start();
    return src;
  }

  env(node, t, a, peak, dur) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + a);
    node.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  noiseBurst(dur, freq, type, peak, sweepTo) {
    const c = this.ctx, t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = c.createGain(); this.env(g, t, 0.005, peak, dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t); src.stop(t + dur + 0.05);
  }

  tone(freq, dur, type, peak, toFreq, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    const g = c.createGain(); this.env(g, t, 0.005, peak, dur);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  onEvent(e, match) {
    if (!this.ctx) return;
    const real = !(match && match.demo); // 5.0: apitos só na partida de verdade (a de fundo fica como antes)
    switch (e.type) {
      case 'hit': {
        const p = Math.min(1, (e.speed || 8) / 20);
        this.tone(200 + p * 60, 0.13, 'sine', 0.5 + p * 0.4, 55);
        this.noiseBurst(0.06, 1400, 'lowpass', 0.25 + p * 0.3);
        break;
      }
      case 'special':
        if (e.tipo === 'ataque' && this.playFile('especialAtaque')) break; // 5.0: especial de ataque com som de arquivo
        if (e.tipo === 'defesa' && this.playFile('especialDefesa')) break; // 5.0: especial de defesa com som de arquivo
        this.noiseBurst(0.6, 300, 'bandpass', 0.6, 4000);
        this.tone(90, 0.5, 'sawtooth', 0.25, 40);
        break;
      case 'net': this.noiseBurst(0.25, 500, 'lowpass', 0.4); break;
      case 'land': this.noiseBurst(0.18, 700, 'lowpass', 0.5); break;
      case 'dive': this.noiseBurst(0.3, 900, 'lowpass', 0.3, 300); break;
      case 'point':
        // 5.0: apito de ponto (src/data/musica.js → efeitos.apitoPonto); no ponto final o 'over' troca pelo de fim
        if (real && (this.pointSrc = this.playFile('apitoPonto'))) break;
        this.tone(2600, 0.12, 'square', 0.07);
        this.tone(2900, 0.28, 'square', 0.07, null, 0.13);
        break;
      case 'swap':
        this.tone(2600, 0.1, 'square', 0.07);
        this.tone(2600, 0.1, 'square', 0.07, null, 0.16);
        this.tone(2900, 0.3, 'square', 0.07, null, 0.32);
        break;
      case 'select': this.tone(660, 0.07, 'square', 0.06 * (e.vol ?? 1)); break;
      case 'deny': this.tone(160, 0.15, 'sawtooth', 0.12); break;
      case 'vs':
        this.noiseBurst(0.5, 200, 'bandpass', 0.5, 3000);
        this.tone(110, 0.6, 'sawtooth', 0.2, 55);
        break;
      case 'switch': this.tone(880, 0.06, 'triangle', 0.08); break;
      case 'formation': this.tone(520, 0.08, 'triangle', 0.1); this.tone(780, 0.08, 'triangle', 0.1, null, 0.08); break;
      // 5.0: apito de início (a partida espera ele para liberar o saque), apito de fim e som da tela Versus
      case 'apitoInicio': this.playFile('apitoInicio', true); break;
      case 'over':
        if (!real) break;
        if (this.pointSrc && this.pointSrc.stop) { try { this.pointSrc.stop(); } catch (_) {} }
        this.pointSrc = null;
        this.playFile('apitoFim');
        break;
      case 'versus': this.playFile('versus', true); break;
      case 'charge': this.tone(300, 0.25, 'triangle', 0.2, 1200); break;
    }
  }
}
