// 5.0 Movimentos: keyframes das poses dos golpes e das outras animações do corpo (parado, correndo, caído…) (dados em src/data/golpes-poses.js; editor:
// docs/editor-movimentos.html). Um keyframe é uma pose inteira num instante t (0 = começo, 1 = fim);
// entre dois keyframes a pose é interpolada campo a campo. Ângulos no arquivo em GRAUS; px no desenho de 256 px.
// Usado por src/art/poses.js (o jogo) e pelo editor.

// campos de uma pose: [caminho, nome, grupo, unidade, mín, máx]
export const CAMPOS = [
  ['rootX', 'Para a frente / trás', 'Corpo', 'px', -40, 40],
  ['rootY', 'Para baixo / cima', 'Corpo', 'px', -40, 80],
  ['bodyRot', 'Giro do corpo todo', 'Corpo', '°', -200, 200],
  ['torso', 'Inclinação do tronco', 'Corpo', '°', -100, 100],
  ['neck', 'Pescoço (cabeça)', 'Corpo', '°', -100, 100],
  ['legF.hip', 'Quadril (coxa)', 'Perna da frente', '°', -200, 200],
  ['legF.knee', 'Joelho', 'Perna da frente', '°', -30, 170],
  ['legB.hip', 'Quadril (coxa)', 'Perna de trás', '°', -200, 200],
  ['legB.knee', 'Joelho', 'Perna de trás', '°', -30, 170],
  ['armF.dx', 'Ombro: frente / trás', 'Braço da frente', 'px', -30, 30],
  ['armF.dy', 'Ombro: baixo / cima', 'Braço da frente', 'px', -30, 30],
  ['armF.sh', 'Ombro (braço)', 'Braço da frente', '°', -200, 200],
  ['armF.el', 'Cotovelo', 'Braço da frente', '°', -60, 170],
  ['armB.dx', 'Ombro: frente / trás', 'Braço de trás', 'px', -30, 30],
  ['armB.dy', 'Ombro: baixo / cima', 'Braço de trás', 'px', -30, 30],
  ['armB.sh', 'Ombro (braço)', 'Braço de trás', '°', -200, 200],
  ['armB.el', 'Cotovelo', 'Braço de trás', '°', -60, 170],
];
export const ROSTOS = [['smile', 'Sorrindo'], ['focus', 'Concentrado'], ['shout', 'Gritando'], ['happy', 'Feliz'], ['sad', 'Triste'], ['dizzy', 'Tonto']];
const RAD = Math.PI / 180;
const ehPx = c => c[3] === 'px';

export const lerCampo = (o, path) => { const i = path.indexOf('.'); return i < 0 ? o[path] : (o[path.slice(0, i)] || {})[path.slice(i + 1)]; };
export function gravarCampo(o, path, v) {
  const i = path.indexOf('.');
  if (i < 0) { o[path] = v; return; }
  const a = path.slice(0, i); o[a] = { ...(o[a] || {}), [path.slice(i + 1)]: v };
}

// pose do jogo (radianos) → keyframe (graus, arredondado)
export function poseParaKey(p, t) {
  const k = { t: Math.round(t * 1000) / 1000 };
  for (const c of CAMPOS) {
    const v = lerCampo(p, c[0]) || 0;
    gravarCampo(k, c[0], ehPx(c) ? Math.round(v * 2) / 2 : Math.round(v / RAD));
  }
  k.face = p.face || 'smile';
  return k;
}

// valor de um campo no instante u. curva 'suave' = cúbica monótona (passa pelos keyframes, não passa do
// valor deles e não para em cada keyframe) · 'linear' = reta de um keyframe ao outro
function valorEm(keys, path, u, curva, def) {
  const n = keys.length, v = i => { const x = lerCampo(keys[i], path); return typeof x === 'number' && isFinite(x) ? x : def; };
  if (u <= keys[0].t || n === 1) return v(0);
  if (u >= keys[n - 1].t) return v(n - 1);
  let i = 0; while (i < n - 2 && u > keys[i + 1].t) i++;
  const t0 = keys[i].t, t1 = keys[i + 1].t, h = t1 - t0, v0 = v(i), v1 = v(i + 1);
  if (h <= 1e-6) return v1;
  const s = (u - t0) / h;
  if (curva === 'linear') return v0 + (v1 - v0) * s;
  const d = k => { const hh = keys[k + 1].t - keys[k].t; return hh > 1e-6 ? (v(k + 1) - v(k)) / hh : 0; };
  const tan = k => { // tangente monótona (PCHIP)
    if (k === 0) return d(0);
    if (k === n - 1) return d(n - 2);
    const d0 = d(k - 1), d1 = d(k);
    if (d0 * d1 <= 0) return 0;
    const h0 = keys[k].t - keys[k - 1].t, h1 = keys[k + 1].t - keys[k].t, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / d0 + w2 / d1);
  };
  const m0 = tan(i), m1 = tan(i + 1);
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * v0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * v1 + (s3 - s2) * h * m1;
}

// ciclo (animações que se repetem, como respirar e correr): o fim emenda no começo. Os keyframes ficam em [0, 1) e a
// lista ganha uma cópia do último antes do 0 e do primeiro depois do 1, para a curva passar suave pela emenda
function emCiclo(keys, u) {
  const ks = [...keys].sort((a, b) => a.t - b.t), a = ks[0], z = ks[ks.length - 1];
  return { ks: [{ ...z, t: z.t - 1 }, ...ks, { ...a, t: a.t + 1 }], u: u - Math.floor(u) };
}

// pose (no formato do jogo, radianos) no instante u de uma lista de keyframes. base = pose para os campos que faltarem.
// ciclo = true: u dá a volta (1,25 = 0,25) e o último keyframe emenda no primeiro
export function poseDosKeys(keys, u, curva = 'suave', base = null, ciclo = false) {
  const out = base ? { ...base, legF: { ...base.legF }, legB: { ...base.legB }, armF: { ...base.armF }, armB: { ...base.armB } }
    : { legF: {}, legB: {}, armF: {}, armB: {} };
  if (!keys || !keys.length) return out;
  if (ciclo && keys.length > 1) {
    const c = emCiclo(keys, u);
    const r = poseDosKeys(c.ks, c.u, curva, base);
    let f = c.ks[c.ks.length - 2].face; // rosto: o do último keyframe que passou (antes do primeiro, o do último da volta)
    for (const k of c.ks.slice(1, -1)) if (k.t <= c.u + 1e-6 && k.face) f = k.face;
    r.face = f || r.face || 'smile';
    return r;
  }
  for (const c of CAMPOS) {
    const def = base ? (lerCampo(base, c[0]) || 0) / (ehPx(c) ? 1 : RAD) : 0;
    const v = valorEm(keys, c[0], u, curva, def);
    const i = c[0].indexOf('.'), r = ehPx(c) ? v : v * RAD;
    if (i < 0) out[c[0]] = r; else out[c[0].slice(0, i)][c[0].slice(i + 1)] = r;
  }
  // rosto: o do último keyframe que já passou
  let f = keys[0].face;
  for (const k of keys) if (k.t <= u + 1e-6 && k.face) f = k.face;
  out.face = f || out.face || 'smile';
  return out;
}

// transforma uma função de pose fn(u) em keyframes (para converter as fórmulas antigas): começa com o início e o
// fim e vai pondo keyframes onde o erro é maior até a diferença ficar abaixo de tolGraus / tolPx (no máximo maxKeys)
// ciclo = true: a função dá a volta (u = 1 é igual a u = 0), então não há keyframe no fim
export function ajustarKeys(fn, { tolGraus = 2, tolPx = 1, maxKeys = 12, amostras = 200, ciclo = false } = {}) {
  const N = ciclo ? amostras - 1 : amostras;
  const U = Array.from({ length: N + 1 }, (_, i) => i / amostras);
  const S = U.map(u => poseParaKey(fn(u), u));
  const ts = new Set(ciclo ? [0] : [0, amostras]);
  for (let i = 1; i <= N; i++) if (S[i].face !== S[i - 1].face) ts.add(i); // troca de rosto = keyframe
  const montar = () => [...ts].sort((a, b) => a - b).map(i => S[i]);
  for (;;) {
    const keys = montar();
    if (keys.length >= maxKeys) return keys;
    let pior = -1, pe = 1;
    for (let i = 0; i <= N; i++) {
      if (ts.has(i)) continue;
      const q = poseParaKey(poseDosKeys(keys, U[i], 'suave', null, ciclo), U[i]);
      let e = 0;
      for (const c of CAMPOS) e = Math.max(e, Math.abs(lerCampo(q, c[0]) - lerCampo(S[i], c[0])) / (ehPx(c) ? tolPx : tolGraus));
      if (e > pe) { pe = e; pior = i; }
    }
    if (pior < 0) return keys;
    ts.add(pior);
  }
}
