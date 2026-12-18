// 5.0 Sons e Músicas: popup "Editar" de cada efeito sonoro (docs/editor-sons.html).
// Trim (apaga o trecho selecionado), crop (fica só o trecho selecionado), velocidade e tom (juntos, como fita,
// ou separados). O resultado vira um WAV novo em assets/sons/ (o arquivo antigo fica na pasta, intacto) e passa a ser
// o arquivo do som, com fade in/fade out opcionais. Range de tom (efeitos.<som>.variacaoTom, em semitons) não mexe no
// arquivo: o jogo (src/audio.js) sorteia um tom entre −x e +x cada vez que o som toca (0 = desligado). Para valer no jogo ainda é preciso "Gravar no jogo". Sons sintetizados (sem arquivo) começam
// do som gerado pelo jogo (src/audio.js), gravado num buffer.
import { Sfx } from '../src/audio.js';
import { decodeAudio } from '../src/midi.js';
import { uploadSom, button } from './editores.js';

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = s => s.toFixed(2).replace('.', ',') + ' s';

// ---------- estilo do popup (uma vez) ----------
function estilo() {
  if (document.getElementById('sons-edicao-css')) return;
  const st = document.createElement('style'); st.id = 'sons-edicao-css';
  st.textContent = `
dialog.ed-som { border: 0; border-radius: 18px; padding: 0; width: min(860px, 96vw); background: var(--surface); color: var(--fg); box-shadow: 0 20px 60px #0008; }
dialog.ed-som::backdrop { background: #0009; }
.ed-som .in { padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; }
.ed-som .cab { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.ed-som .cab b { font-family: var(--display); font-weight: 400; font-size: 26px; line-height: 1; }
.ed-som .origem { color: var(--muted); font-weight: 800; font-size: 13px; }
.ed-som canvas { width: 100%; height: 150px; display: block; background: var(--bg); border: 2px solid var(--line); border-radius: 12px; cursor: crosshair; touch-action: none; }
.ed-som .linha { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-weight: 800; font-size: 14px; color: var(--muted); }
.ed-som .linha input[type="number"] { width: 90px; }
.ed-som .linha .sep { flex: 1 1 auto; }
.ed-som .dur { color: var(--fg); font-weight: 900; }
.ed-som .ctl { display: grid; grid-template-columns: 110px minmax(0, 1fr) 90px; gap: 8px; align-items: center; font-weight: 800; font-size: 14px; color: var(--muted); }
.ed-som .ctl input[type="range"] { width: 100%; accent-color: var(--zone); }
.ed-som .ctl output { text-align: right; color: var(--fg); font-weight: 900; }
.ed-som .ctl.off { opacity: .45; }
.ed-som .dica { margin: 0; color: var(--muted); font-size: 13px; font-weight: 700; }
.ed-som .msg { font-size: 14px; font-weight: 900; color: var(--warn); }
.ed-som .msg.ok { color: var(--ok); }
.ed-som .msg:empty { display: none; }
.ed-som .rodape { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; border-top: 2px solid var(--line); padding-top: 12px; }
`;
  document.head.append(st);
}

// ---------- áudio cru: { sr, ch: [Float32Array...] } ----------
const dur = a => a.ch[0].length / a.sr;
const deBuffer = b => ({ sr: b.sampleRate, ch: Array.from({ length: b.numberOfChannels }, (_, i) => new Float32Array(b.getChannelData(i))) });
const fatia = (a, i0, i1) => ({ sr: a.sr, ch: a.ch.map(c => c.slice(i0, i1)) });
function semTrecho(a, i0, i1) {
  return { sr: a.sr, ch: a.ch.map(c => { const o = new Float32Array(c.length - (i1 - i0)); o.set(c.subarray(0, i0)); o.set(c.subarray(i1), i0); return o; }) };
}
function paraBuffer(ctx, a) {
  const b = ctx.createBuffer(a.ch.length, Math.max(1, a.ch[0].length), a.sr);
  a.ch.forEach((c, i) => b.copyToChannel(c, i));
  return b;
}

// reamostra (como tocar a fita mais rápido/devagar): fator r > 1 = mais curto e mais agudo
function reamostrar(a, r) {
  if (Math.abs(r - 1) < 1e-4) return a;
  const n = Math.max(1, Math.floor(a.ch[0].length / r));
  return { sr: a.sr, ch: a.ch.map(c => {
    const o = new Float32Array(n), L = c.length - 1;
    for (let i = 0; i < n; i++) { const x = i * r, j = Math.floor(x), f = x - j; o[i] = j >= L ? c[L] : c[j] + (c[j + 1] - c[j]) * f; }
    return o;
  }) };
}

// estica/encolhe o tempo sem mudar o tom (WSOLA): alpha = duração nova / duração antiga
function esticar(a, alpha) {
  if (Math.abs(alpha - 1) < 1e-4) return a;
  const len = a.ch[0].length;
  const N = 2 * Math.round(a.sr * 0.02), Hs = N / 2, Ha = Hs / alpha, D = Math.round(N / 4);
  if (len < N * 2) return reamostrar(a, 1 / alpha); // curto demais: só muda a velocidade da fita
  const w = new Float32Array(N); for (let j = 0; j < N; j++) w[j] = 0.5 - 0.5 * Math.cos(2 * Math.PI * j / N);
  const mono = new Float32Array(len);
  for (const c of a.ch) for (let i = 0; i < len; i++) mono[i] += c[i] / a.ch.length;
  const outLen = Math.max(1, Math.round(len * alpha));
  const out = a.ch.map(() => new Float32Array(outLen + N)), soma = new Float32Array(outLen + N);
  let prev = 0;
  for (let k = 0; k * Hs < outLen; k++) {
    let idx = 0;
    if (k > 0) {
      const alvo = prev + Hs, nom = Math.round(k * Ha);
      let melhor = -Infinity; idx = cl(nom, 0, len - N);
      for (let d = -D; d <= D; d += 2) {
        const cand = nom + d; if (cand < 0 || cand > len - N) continue;
        let s = 0, e = 1e-9;
        for (let j = 0; j < N; j += 4) { const x = alvo + j < len ? mono[alvo + j] : 0, y = mono[cand + j]; s += x * y; e += y * y; }
        const v = s / Math.sqrt(e);
        if (v > melhor) { melhor = v; idx = cand; }
      }
    }
    const o0 = k * Hs;
    for (let c = 0; c < a.ch.length; c++) {
      const src = a.ch[c], dst = out[c];
      for (let j = 0; j < N; j++) { const i = idx + j; if (i < len) dst[o0 + j] += src[i] * w[j]; }
    }
    for (let j = 0; j < N; j++) soma[o0 + j] += w[j];
    prev = idx;
  }
  // a primeira meia janela não tem par para somar: divide pela soma das janelas (sem estourar perto de zero)
  return { sr: a.sr, ch: out.map(c => { const o = new Float32Array(outLen); for (let i = 0; i < outLen; i++) o[i] = c[i] / Math.max(soma[i], 0.5); return o; }) };
}

// velocidade v (2 = metade do tempo) e tom em semitons; fita = os dois juntos (o tom segue a velocidade)
function processar(a, { vel, semi, fita }) {
  if (fita) return reamostrar(a, vel);
  const r = Math.pow(2, semi / 12);
  return reamostrar(esticar(a, r / vel), r); // estica r/vel e reamostra r: duração /vel, tom ×r
}

// fade in / fade out (segundos) no som já processado
function comFade(a, fi, fo) {
  const n = a.ch[0].length, ni = Math.min(n, Math.round(fi * a.sr)), no = Math.min(n, Math.round(fo * a.sr));
  if (!ni && !no) return a;
  return { sr: a.sr, ch: a.ch.map(c => {
    const o = new Float32Array(c);
    for (let i = 0; i < ni; i++) o[i] *= i / ni;
    for (let i = 0; i < no; i++) o[n - 1 - i] *= i / no;
    return o;
  }) };
}

// WAV 16 bits
function wav(a) {
  const nc = a.ch.length, n = a.ch[0].length, bytes = 44 + n * nc * 2;
  const v = new DataView(new ArrayBuffer(bytes));
  const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, bytes - 8, true); s(8, 'WAVE'); s(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true); v.setUint32(24, a.sr, true);
  v.setUint32(28, a.sr * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true);
  s(36, 'data'); v.setUint32(40, n * nc * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { const x = cl(a.ch[c][i], -1, 1); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
  return new Blob([v], { type: 'audio/wav' });
}

// grava o som sintetizado do jogo (src/audio.js) num buffer, sem volume/pan (esses ficam na mesa)
async function gravarSintetizado(ev) {
  const sr = 44100, off = new OfflineAudioContext(2, sr * 3, sr);
  const s = new Sfx({ dados: { volumeEfeitos: 1, efeitos: {} } });
  s.ctx = off; s.master = off.createGain(); s.master.gain.value = 1; s.master.connect(off.destination);
  s.noise = off.createBuffer(1, sr, sr); const d = s.noise.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1;
  s.files = {}; s.loading = {};
  s.onEvent(ev, { demo: false });
  const a = deBuffer(await off.startRendering());
  let fim = a.ch[0].length; // corta o silêncio do fim
  while (fim > 1 && a.ch.every(c => Math.abs(c[fim - 1]) < 1e-4)) fim--;
  return fatia(a, 0, Math.min(a.ch[0].length, fim + Math.round(sr * 0.02)));
}

// ---------- popup ----------
// opts: { nome, id, obj (efeitos.<id>), ev (evento do jogo para o sintetizado), sint, volume() (ganho para ouvir), canSave() , onSalvo(path) }
export async function editarSom(opts) {
  estilo();
  const { nome, id, obj, ev, sint } = opts;
  const dlg = document.createElement('dialog'); dlg.className = 'ed-som';
  const inn = document.createElement('div'); inn.className = 'in'; dlg.append(inn);
  const cab = document.createElement('div'); cab.className = 'cab';
  const tit = document.createElement('b'); tit.textContent = 'Editar: ' + nome;
  const origem = document.createElement('span'); origem.className = 'origem'; origem.textContent = 'carregando…';
  cab.append(tit, origem);
  const cv = document.createElement('canvas');
  const msgEl = document.createElement('div'); msgEl.className = 'msg';
  const msg = (t, ok = false) => { msgEl.textContent = t; msgEl.className = 'msg' + (ok ? ' ok' : ''); };
  inn.append(cab, cv, msgEl);
  document.body.append(dlg);
  dlg.showModal();

  let ctx = null, tocando = null;
  const parar = () => { if (tocando) { try { tocando.stop(); } catch (_) {} tocando = null; } };
  const fechar = () => { parar(); if (ctx) ctx.close().catch(() => {}); dlg.close(); dlg.remove(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });

  // de onde vem o som: o arquivo (se tiver e estiver em uso), senão o sintetizado
  let base;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    const usaArq = obj.arquivo && (obj.ligada !== false || !sint);
    if (usaArq) {
      const r = await fetch('../' + obj.arquivo, { cache: 'no-store' });
      if (!r.ok) throw new Error('não achei o arquivo ' + obj.arquivo);
      base = deBuffer(await decodeAudio(ctx, await r.arrayBuffer()));
      origem.textContent = 'arquivo: ' + obj.arquivo.split('/').pop();
    } else if (sint) {
      base = await gravarSintetizado(ev);
      origem.textContent = 'som sintetizado do jogo';
    } else throw new Error('este som não tem arquivo: envie um primeiro');
  } catch (e) {
    msg('não deu para abrir: ' + e.message);
    const r = document.createElement('div'); r.className = 'rodape'; r.append(button('Fechar', fechar)); inn.append(r);
    return;
  }

  let atual = base, hist = [];
  let sel = null; // [s0, s1] em segundos
  const ajuste = { vel: 1, semi: 0, fita: false, fadeIn: 0, fadeOut: 0 };
  let varTom = cl(+obj.variacaoTom || 0, 0, 12); // range de tom (fica nos dados, não no arquivo)

  // seleção (início/fim em segundos)
  const lsel = document.createElement('div'); lsel.className = 'linha';
  const nI = document.createElement('input'), nF = document.createElement('input');
  for (const n of [nI, nF]) { n.type = 'number'; n.min = 0; n.step = 0.01; }
  const durEl = document.createElement('span'); durEl.className = 'dur';
  nI.oninput = nF.oninput = () => {
    const a = cl(+nI.value || 0, 0, dur(atual)), b = cl(+nF.value || 0, 0, dur(atual));
    sel = b - a > 0.001 ? [Math.min(a, b), Math.max(a, b)] : null; desenhar(); botoes();
  };
  const bTudo = button('Selecionar tudo', () => { sel = [0, dur(atual)]; desenhar(); botoes(); });
  const bLimpa = button('Limpar seleção', () => { sel = null; desenhar(); botoes(); });
  const sp = document.createElement('span'); sp.className = 'sep';
  lsel.append('Seleção: de', nI, 'até', nF, 's', bTudo, bLimpa, sp, durEl);

  // trim / crop / desfazer
  const lcorte = document.createElement('div'); lcorte.className = 'linha';
  const idx = () => [Math.round(sel[0] * atual.sr), Math.round(sel[1] * atual.sr)];
  const mudar = novo => { hist.push(atual); atual = novo; sel = null; desenhar(); botoes(); };
  const bCrop = button('Crop: ficar só com a seleção', () => { const [a, b] = idx(); if (b - a > 1) mudar(fatia(atual, a, b)); });
  const bTrim = button('Trim: apagar a seleção', () => { const [a, b] = idx(); if (atual.ch[0].length - (b - a) > 1) mudar(semTrecho(atual, a, b)); });
  const bDesf = button('↶ Desfazer', () => { if (hist.length) { atual = hist.pop(); sel = null; desenhar(); botoes(); } });
  const bOrig = button('Voltar ao som original', () => { if (atual !== base) mudar(base); });
  lcorte.append(bCrop, bTrim, bDesf, bOrig);

  // velocidade e tom
  function ctl(label, { min, max, step, fmt, padrao }, get, set) {
    const w = document.createElement('label'); w.className = 'ctl';
    const r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = get();
    const o = document.createElement('output'); o.textContent = fmt(get());
    r.oninput = () => { set(+r.value); o.textContent = fmt(+r.value); desenhar(); };
    r.ondblclick = () => { r.value = padrao; r.oninput(); };
    w.append(document.createTextNode(label), r, o);
    w._r = r;
    return w;
  }
  const cVel = ctl('Velocidade', { min: 0.25, max: 3, step: 0.05, padrao: 1, fmt: v => v.toFixed(2).replace('.', ',') + '×' }, () => ajuste.vel, v => { ajuste.vel = v; });
  const cTom = ctl('Tom', { min: -12, max: 12, step: 0.5, padrao: 0, fmt: v => (v > 0 ? '+' : '') + String(v).replace('.', ',') + ' st' }, () => ajuste.semi, v => { ajuste.semi = v; });
  const lf = document.createElement('label'); lf.className = 'switch';
  const fi = document.createElement('input'); fi.type = 'checkbox';
  fi.onchange = () => { ajuste.fita = fi.checked; cTom._r.disabled = fi.checked; cTom.classList.toggle('off', fi.checked); desenhar(); };
  lf.append(fi, document.createTextNode('Como fita: a velocidade muda o tom junto (mais rápido = mais agudo)'));
  const fmtS = v => v.toFixed(2).replace('.', ',') + ' s';
  const cFi = ctl('Fade in', { min: 0, max: 3, step: 0.01, padrao: 0, fmt: fmtS }, () => ajuste.fadeIn, v => { ajuste.fadeIn = v; });
  const cFo = ctl('Fade out', { min: 0, max: 3, step: 0.01, padrao: 0, fmt: fmtS }, () => ajuste.fadeOut, v => { ajuste.fadeOut = v; });
  const cVar = ctl('Range de tom', { min: 0, max: 12, step: 0.5, padrao: 0, fmt: v => v ? '±' + String(v).replace('.', ',') + ' st' : 'desligado' }, () => varTom, v => { varTom = v; });
  const dVar = document.createElement('p'); dVar.className = 'dica';
  dVar.textContent = 'Range de tom: cada vez que o som toca (no jogo e no editor) sai num tom sorteado entre −x e +x semitons (0 = sempre o original). Não muda o arquivo.';
  const dica = document.createElement('p'); dica.className = 'dica';
  dica.textContent = 'Arraste na onda para selecionar um trecho. Velocidade, tom e fades valem para o som inteiro e só entram ao ouvir e ao salvar; duplo clique numa barra volta ao normal. Salvar cria um WAV novo em assets/sons/ (o arquivo antigo continua na pasta); depois use "Gravar no jogo".';

  // rodapé
  const rod = document.createElement('div'); rod.className = 'rodape';
  const bOuvir = button('▶ Ouvir', () => ouvir(false));
  const bOuvirSel = button('▶ Ouvir a seleção', () => ouvir(true));
  const bParar = button('■ Parar', parar);
  const bCanc = button('Cancelar', fechar);
  const bSalvar = button('Salvar som editado', salvar, 'primary');
  rod.append(bOuvir, bOuvirSel, bParar, sp.cloneNode(), bCanc, bSalvar);

  // 5.2: sons em looping (clima, ambiente): sem range de tom, e o Ouvir repete
  inn.append(lsel, lcorte, cVel, cTom, lf, cFi, cFo, ...(opts.loop ? [] : [cVar, dVar]), dica, rod);

  const semVelTom = () => ajuste.fita ? Math.abs(ajuste.vel - 1) < 1e-4 : Math.abs(ajuste.vel - 1) < 1e-4 && ajuste.semi === 0;
  const semAjuste = () => semVelTom() && !ajuste.fadeIn && !ajuste.fadeOut;
  const resultado = (a = atual) => comFade(semVelTom() ? a : processar(a, ajuste), ajuste.fadeIn, ajuste.fadeOut);
  const durFinal = () => ajuste.fita ? dur(atual) / ajuste.vel : dur(atual) / ajuste.vel;

  function botoes() {
    bCrop.disabled = bTrim.disabled = bOuvirSel.disabled = bLimpa.disabled = !sel;
    bDesf.disabled = !hist.length;
    bOrig.disabled = atual === base;
    nI.max = nF.max = dur(atual).toFixed(2);
    nI.value = sel ? sel[0].toFixed(2) : ''; nF.value = sel ? sel[1].toFixed(2) : '';
    nI.placeholder = '0,00'; nF.placeholder = dur(atual).toFixed(2);
  }

  // onda
  function desenhar() {
    const dpr = window.devicePixelRatio || 1, W = Math.max(200, cv.clientWidth), H = 150;
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const css = getComputedStyle(document.documentElement);
    const T = dur(atual), n = atual.ch[0].length;
    if (sel) { g.fillStyle = css.getPropertyValue('--sun').trim() || '#ffcf2e'; g.globalAlpha = 0.45; g.fillRect(sel[0] / T * W, 0, (sel[1] - sel[0]) / T * W, H); g.globalAlpha = 1; }
    g.strokeStyle = css.getPropertyValue('--line').trim(); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    g.fillStyle = css.getPropertyValue('--zone').trim() || '#ff5a3c';
    for (let x = 0; x < W; x++) {
      const i0 = Math.floor(x / W * n), i1 = Math.max(i0 + 1, Math.floor((x + 1) / W * n));
      let lo = 0, hi = 0;
      for (const c of atual.ch) for (let i = i0; i < i1 && i < n; i++) { if (c[i] < lo) lo = c[i]; if (c[i] > hi) hi = c[i]; }
      g.fillRect(x, H / 2 - hi * H / 2, 1, Math.max(1, (hi - lo) * H / 2));
    }
    // fades (sobre o som final, desenhados na escala do som atual)
    const k = T / durFinal(), xi = ajuste.fadeIn * k / T * W, xo = ajuste.fadeOut * k / T * W;
    if (xi > 0 || xo > 0) {
      g.strokeStyle = css.getPropertyValue('--fg').trim(); g.lineWidth = 2; g.beginPath();
      g.moveTo(0, H); g.lineTo(Math.min(W, xi), 4); g.lineTo(Math.max(0, W - xo), 4); g.lineTo(W, H); g.stroke(); g.lineWidth = 1;
    }
    durEl.textContent = 'duração: ' + seg(T) + (semVelTom() ? '' : ' → ' + seg(durFinal()));
  }

  // arrastar para selecionar
  let arrasto = null;
  const tempo = e => { const r = cv.getBoundingClientRect(); return cl((e.clientX - r.left) / r.width, 0, 1) * dur(atual); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); arrasto = tempo(e); sel = null; desenhar(); botoes(); };
  cv.onpointermove = e => { if (arrasto == null) return; const t = tempo(e); sel = Math.abs(t - arrasto) > 0.002 ? [Math.min(t, arrasto), Math.max(t, arrasto)] : null; desenhar(); botoes(); };
  cv.onpointerup = () => { arrasto = null; };

  function ouvir(soSel) {
    parar();
    if (ctx.state === 'suspended') ctx.resume();
    let a = atual;
    if (soSel && sel) { const [i0, i1] = idx(); a = fatia(atual, i0, i1); }
    msg('processando…', true);
    setTimeout(() => {
      try {
        const buf = paraBuffer(ctx, resultado(a));
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!opts.loop && !soSel; // 5.2: looping
        if (varTom > 0) src.playbackRate.value = Math.pow(2, (Math.random() * 2 - 1) * varTom / 12); // range de tom, igual ao jogo
        const gn = ctx.createGain(); gn.gain.value = opts.volume ? opts.volume() : 1;
        let out = gn;
        if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = cl(obj.pan ?? 0, -1, 1); gn.connect(p); out = p; }
        src.connect(gn); out.connect(ctx.destination);
        src.onended = () => { if (tocando === src) tocando = null; };
        src.start(); tocando = src; msg('');
      } catch (e) { msg('não tocou: ' + e.message); }
    }, 10);
  }

  async function salvar() {
    const mudouVar = varTom !== cl(+obj.variacaoTom || 0, 0, 12);
    if (atual === base && semAjuste()) { // só o range de tom: não precisa de arquivo novo
      if (!mudouVar) { msg('nada mudou: edite antes de salvar'); return; }
      opts.onVar && opts.onVar(varTom); fechar(); return;
    }
    if (opts.canSave && !opts.canSave()) { msg('para salvar, abra o editor pelo servidor do jogo (serve.ps1)'); return; }
    parar(); bSalvar.disabled = true; msg('processando e enviando…', true);
    try {
      await new Promise(r => setTimeout(r, 10));
      const blob = wav(resultado());
      const path = await uploadSom('sons', id, new File([blob], id + '.wav', { type: 'audio/wav' }));
      if (mudouVar && opts.onVar) opts.onVar(varTom);
      opts.onSalvo && opts.onSalvo(path);
      fechar();
    } catch (e) { msg('não salvou: ' + e.message); bSalvar.disabled = false; }
  }

  botoes();
  requestAnimationFrame(desenhar);
}
