// 5.0: sons e músicas em MIDI (.mid / .midi). O navegador não toca MIDI sozinho: aqui o arquivo é lido e
// "tocado" num sintetizador simples (osciladores e ruído do Web Audio) dentro de um OfflineAudioContext,
// que devolve um AudioBuffer igual ao de um MP3/WAV. Assim a música (src/music.js), os efeitos
// (src/audio.js) e o editor de sons (docs/editor-sons.html) tratam os três formatos do mesmo jeito.
// Timbres aproximados pela família do instrumento General MIDI; canal 10 = bateria.

const MIDI_RATE = 22050;      // qualidade do som gerado (metade de um CD: leve e suficiente para o sintetizador)
const MIDI_MAX_S = 6 * 60;    // músicas mais longas são cortadas em 6 minutos (memória)

export const isMidi = bytes => bytes.length > 4 && bytes[0] === 0x4d && bytes[1] === 0x54 && bytes[2] === 0x68 && bytes[3] === 0x64; // "MThd"

// lê qualquer arquivo de som (MP3, WAV, OGG ou MIDI) e devolve um AudioBuffer
export function decodeAudio(ctx, arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (isMidi(bytes)) return renderMidi(parseMidi(bytes));
  return ctx.decodeAudioData(arrayBuffer);
}

// ---------- leitura do arquivo (Standard MIDI File, formatos 0 e 1) ----------
export function parseMidi(bytes) {
  let p = 0;
  const u32 = () => (bytes[p++] << 24 | bytes[p++] << 16 | bytes[p++] << 8 | bytes[p++]) >>> 0;
  const u16 = () => bytes[p++] << 8 | bytes[p++];
  const vlq = () => { let v = 0, b; do { b = bytes[p++]; v = v * 128 + (b & 0x7f); } while (b & 0x80 && p < bytes.length); return v; };
  const tag = () => String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
  if (tag() !== 'MThd') throw new Error('não é um arquivo MIDI');
  p += 4; const hlen = u32(); const start = p;
  u16(); const ntracks = u16(); const div = u16();
  p = start + hlen;
  // divisão: ticks por semínima (o normal) ou SMPTE (quadros × ticks por segundo)
  const smpte = div & 0x8000 ? (256 - (div >> 8)) * (div & 0xff) : 0;
  const tpq = smpte ? 0 : div || 96;
  const events = []; // { tick, ord, type, ch, a, b }
  let ord = 0;
  for (let t = 0; t < ntracks && p + 8 <= bytes.length; t++) {
    const id = tag(); p += 4; const len = u32(); const end = Math.min(bytes.length, p + len);
    if (id !== 'MTrk') { p = end; continue; }
    let tick = 0, status = 0;
    while (p < end) {
      tick += vlq();
      let b = bytes[p];
      if (b & 0x80) { status = b; p++; } else if (!status) { p++; continue; } // running status
      const hi = status & 0xf0, ch = status & 0x0f;
      if (status === 0xff) { // meta
        const type = bytes[p++]; const l = vlq();
        if (type === 0x51 && l === 3) events.push({ tick, ord: ord++, type: 'tempo', a: bytes[p] << 16 | bytes[p + 1] << 8 | bytes[p + 2] });
        p += l; if (type === 0x2f) break;
        status = 0;
      } else if (status === 0xf0 || status === 0xf7) { const l = vlq(); p += l; status = 0; } // sysex
      else if (hi === 0xc0 || hi === 0xd0) { events.push({ tick, ord: ord++, type: hi === 0xc0 ? 'prog' : 'press', ch, a: bytes[p++] }); }
      else { const a = bytes[p++], c = bytes[p++];
        if (hi === 0x90 && c > 0) events.push({ tick, ord: ord++, type: 'on', ch, a, b: c });
        else if (hi === 0x80 || hi === 0x90) events.push({ tick, ord: ord++, type: 'off', ch, a });
        else if (hi === 0xb0) events.push({ tick, ord: ord++, type: 'cc', ch, a, b: c });
        else if (hi === 0xe0) events.push({ tick, ord: ord++, type: 'bend', ch, a: (c << 7 | a) - 8192 });
      }
    }
    p = end;
  }
  // ticks → segundos (com as trocas de andamento)
  events.sort((x, y) => x.tick - y.tick || (x.type === 'off') - (y.type === 'off') || x.ord - y.ord);
  let uspq = 500000, lastTick = 0, sec = 0;
  for (const e of events) {
    sec += smpte ? (e.tick - lastTick) / smpte : (e.tick - lastTick) * uspq / 1e6 / tpq;
    lastTick = e.tick; e.t = sec;
    if (e.type === 'tempo') uspq = e.a || 500000;
  }
  // notas com começo e fim
  const notes = [], open = new Map(), chans = Array.from({ length: 16 }, () => ({ prog: 0, cc: [] }));
  for (const e of events) {
    if (e.type === 'prog') chans[e.ch].prog = e.a;
    else if (e.type === 'cc' && (e.a === 7 || e.a === 10 || e.a === 11)) chans[e.ch].cc.push({ t: e.t, n: e.a, v: e.b });
    else if (e.type === 'on') {
      const k = e.ch * 128 + e.a;
      if (!open.has(k)) open.set(k, []);
      open.get(k).push({ ch: e.ch, key: e.a, vel: e.b, t0: e.t, prog: chans[e.ch].prog });
    } else if (e.type === 'off') {
      const list = open.get(e.ch * 128 + e.a);
      const n = list && list.shift();
      if (n) { n.t1 = e.t; notes.push(n); }
    }
  }
  for (const list of open.values()) for (const n of list) { n.t1 = n.t0 + 0.5; notes.push(n); } // nota sem fim
  const dur = notes.reduce((m, n) => Math.max(m, n.t1), 0);
  return { notes, chans, dur };
}

// ---------- sintetizador ----------
// timbre pela família do instrumento General MIDI (programa 0–127)
function timbre(prog) {
  const f = prog >> 3;
  //            onda        ataque  queda   sustento  soltura  filtro (Hz, 0 = sem)  ganho
  if (f === 0) return { w: 'triangle', a: 0.005, d: 0.9, s: 0.25, r: 0.25, lp: 0, g: 0.9 };      // piano
  if (f === 1) return { w: 'sine', a: 0.002, d: 0.5, s: 0.0, r: 0.3, lp: 0, g: 0.9 };            // percussão com afinação
  if (f === 2) return { w: 'square', a: 0.01, d: 0.1, s: 0.8, r: 0.08, lp: 2500, g: 0.35 };       // órgão
  if (f === 3) return { w: 'triangle', a: 0.003, d: 0.6, s: 0.15, r: 0.15, lp: 0, g: 0.8 };      // violão/guitarra
  if (f === 4) return { w: 'sawtooth', a: 0.005, d: 0.3, s: 0.6, r: 0.1, lp: 700, g: 0.8 };       // baixo
  if (f === 5 || f === 6) return { w: 'sawtooth', a: 0.12, d: 0.3, s: 0.8, r: 0.35, lp: 2200, g: 0.35 }; // cordas, coro
  if (f === 7) return { w: 'sawtooth', a: 0.03, d: 0.2, s: 0.75, r: 0.12, lp: 3000, g: 0.4 };    // metais
  if (f === 8 || f === 9) return { w: 'square', a: 0.03, d: 0.2, s: 0.7, r: 0.12, lp: 2600, g: 0.3 };    // palhetas, sopros
  if (f === 10) return { w: 'square', a: 0.005, d: 0.2, s: 0.7, r: 0.1, lp: 4000, g: 0.3 };      // synth lead
  if (f === 11) return { w: 'sawtooth', a: 0.25, d: 0.5, s: 0.8, r: 0.6, lp: 1800, g: 0.3 };     // synth pad
  return { w: 'triangle', a: 0.01, d: 0.4, s: 0.4, r: 0.2, lp: 0, g: 0.7 };
}

function noiseBuffer(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function drum(ctx, out, noise, key, t, v) {
  const g = ctx.createGain(); g.connect(out);
  if (key === 35 || key === 36) { // bumbo
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
    g.gain.setValueAtTime(v * 1.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); o.start(t); o.stop(t + 0.32); return;
  }
  const src = ctx.createBufferSource(); src.buffer = noise;
  const f = ctx.createBiquadFilter();
  let dur = 0.12, peak = v * 0.6;
  if (key === 38 || key === 40 || key === 37 || key === 39) { f.type = 'bandpass'; f.frequency.value = 1800; dur = 0.18; peak = v; } // caixa, palma
  else if (key === 42 || key === 44) { f.type = 'highpass'; f.frequency.value = 7000; dur = 0.05; }   // chimbal fechado
  else if (key === 46) { f.type = 'highpass'; f.frequency.value = 6500; dur = 0.3; }                  // chimbal aberto
  else if (key === 49 || key === 51 || key === 52 || key === 55 || key === 57 || key === 59) { f.type = 'highpass'; f.frequency.value = 5000; dur = 0.8; peak = v * 0.45; } // pratos
  else if (key >= 41 && key <= 50) { // tons
    const o = ctx.createOscillator(); const hz = 80 + (key - 41) * 18;
    o.frequency.setValueAtTime(hz * 1.6, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.12);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); o.start(t); o.stop(t + 0.32); return;
  } else { f.type = 'bandpass'; f.frequency.value = 3000; }
  g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g); src.start(t); src.stop(t + dur + 0.02);
}

export async function renderMidi(song) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) throw new Error('sem OfflineAudioContext');
  const len = Math.min(MIDI_MAX_S, song.dur + 1.2);
  const ctx = new OAC(2, Math.max(1, Math.ceil(len * MIDI_RATE)), MIDI_RATE);
  const master = ctx.createGain(); master.gain.value = 0.32; master.connect(ctx.destination);
  const noise = noiseBuffer(ctx);
  // um "canal de mesa" por canal MIDI: volume (CC7 × CC11) e pan (CC10), com as mudanças ao longo da música
  const bus = song.chans.map(c => {
    const g = ctx.createGain(), pan = ctx.createStereoPanner();
    g.connect(pan).connect(master);
    let vol = 100, expr = 127;
    g.gain.setValueAtTime(1, 0);
    for (const e of c.cc) {
      if (e.t > len) break;
      if (e.n === 7) vol = e.v; else if (e.n === 11) expr = e.v;
      if (e.n === 10) pan.pan.setValueAtTime(Math.max(-1, Math.min(1, (e.v - 64) / 63)), e.t);
      else g.gain.setValueAtTime((vol / 100) * (expr / 127), e.t);
    }
    return g;
  });
  for (const n of song.notes) {
    if (n.t0 >= len) continue;
    const v = n.vel / 127;
    if (n.ch === 9) { drum(ctx, bus[9], noise, n.key, n.t0, v); continue; }
    const tb = timbre(n.prog), t0 = n.t0, t1 = Math.min(len, Math.max(n.t1, t0 + 0.03));
    const o = ctx.createOscillator(); o.type = tb.w; o.frequency.value = 440 * Math.pow(2, (n.key - 69) / 12);
    const g = ctx.createGain(), peak = v * tb.g, sus = Math.max(0.0001, peak * tb.s);
    g.gain.setValueAtTime(0.0001, t0);
    const ta = Math.min(tb.a, (t1 - t0) * 0.5); // nota curta: ataque cabe antes do fim
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + ta);
    g.gain.setTargetAtTime(sus, t0 + ta, tb.d / 3);
    g.gain.setTargetAtTime(0.0001, t1, tb.r / 3);
    let node = o;
    if (tb.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tb.lp; node.connect(f); node = f; }
    node.connect(g).connect(bus[n.ch]);
    o.start(t0); o.stop(Math.min(len, t1 + tb.r * 2 + 0.05));
  }
  return ctx.startRendering();
}
