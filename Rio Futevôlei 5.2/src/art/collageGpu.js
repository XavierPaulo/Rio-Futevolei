// 5.0 Colagem na placa de vídeo: o acabamento de recorte de revista dos atletas na quadra (foto P&B, estampa gasta,
// pontinhos de impressão, fibra do papel, borda de papel recortado e sombra do recorte colado) feito no shader do
// próprio atleta, em vez de ~30 operações de canvas 2D por atleta a cada quadro (que travavam o jogo em ~44 fps).
// O corpo continua desenhado no canvas a cada quadro, com a pose exata (pintaCorpo em collage.js, sem acabamento);
// as contas abaixo são as mesmas da composição do canvas (pasteCutout + photoFinish), feitas por pixel.
// Liga/desliga: src/data/colagem.js → acabamentoNaPlaca (editor visual → Recortes de papel).
import * as THREE from 'three';
import COL from '../data/colagem.js';
import { texturasAcabamento } from './collage.js';

const hex3 = (h, def) => {
  const s = String(h || def).replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map(x => x + x).join('') : s, 16) || 0;
  return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
// cor CSS qualquer (rgba, hex, nome) → [r, g, b, a] de 0 a 1, do jeito que o canvas entende
let corCtx = null;
const corCache = new Map();
function corCss(str, def) {
  const k = String(str || def);
  if (corCache.has(k)) return corCache.get(k);
  corCtx = corCtx || document.createElement('canvas').getContext('2d');
  corCtx.fillStyle = def; corCtx.fillStyle = k;
  const v = corCtx.fillStyle; let r;
  if (v[0] === '#') { const c = hex3(v); r = [c.x, c.y, c.z, 1]; }
  else { const m = v.match(/[\d.]+/g).map(Number); r = [m[0] / 255, m[1] / 255, m[2] / 255, m[3] ?? 1]; }
  corCache.set(k, r);
  return r;
}

function texPadrao(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = false; // y para baixo, como no canvas
  t.premultiplyAlpha = true; // as contas de composição do canvas são em alfa pré-multiplicado
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  return t;
}
let texs = null; // { pontos, fibra, gasto } → { canvas, tex }
function texturas() {
  const c = texturasAcabamento(256);
  texs = texs || {};
  for (const k of ['pontos', 'fibra', 'gasto']) {
    if (!texs[k] || texs[k].canvas !== c[k]) { if (texs[k]) texs[k].tex.dispose(); texs[k] = { canvas: c[k], tex: texPadrao(c[k]) }; }
  }
  return texs;
}

const FRAG = /* glsl */`
#ifdef USE_MAP
  // pixel do canvas do atleta (256 px, y para baixo)
  vec2 cpx = vec2(vMapUv.x, 1.0 - vMapUv.y) * uPx;
  vec4 o = texture2D(map, vMapUv);
  float a = o.a;
  vec3 c = o.rgb;
  // foto de revista (photoFinish): P&B com contraste e brilho, multiplica pelo papel claro, clareia até a tinta
  // escura, devolve um pouco da cor original (modo "color") e recorta pelo desenho original
  if (uFoto > 0.5) {
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    l = clamp((l - 0.5) * uContr + 0.5, 0.0, 1.0);
    l = clamp(l * uBril, 0.0, 1.0);
    vec3 r = uClaro * (1.0 - a) + a * l * uClaro;
    r = max(r, uEscuro);
    float lr = dot(r, vec3(0.3, 0.59, 0.11));
    r = mix(r, colSetLum(c, lr), a * uCorF);
    c = r;
  }
  vec3 P = c * a; // pré-multiplicado
  // estampa gasta, pontinhos de impressão e fibra do papel: "source-atop" (só dentro do desenho)
  if (uDesg > 0.0) { vec4 w = texture2D(tGasto, cpx / uGastoN); P = w.rgb * uDesg * a + P * (1.0 - w.a * uDesg); }
  if (uPontosF > 0.0) { vec4 d = texture2D(tPontos, cpx / uPontosN); P = d.rgb * uPontosF * a + P * (1.0 - d.a * uPontosF); }
  { vec4 g = texture2D(tFibra, cpx / uFibraN); P = g.rgb * a + P * (1.0 - g.a); }
  // borda de papel (n cópias da silhueta em volta + uma no meio) e sombra do recorte (n cópias deslocadas)
  float ps = 1.0, pp = 1.0 - a;
  for (int i = 0; i < 32; i++) {
    if (i >= uLados) break;
    float an = float(i) / float(uLados) * 6.28318530718 + 0.3;
    vec2 off = vec2(cos(an), sin(an)) * uBorda;
    vec2 q1 = cpx - uSomb - off, q2 = cpx - off;
    ps *= 1.0 - uSombCor.a * texture2D(map, vec2(q1.x / uPx, 1.0 - q1.y / uPx)).a;
    pp *= 1.0 - texture2D(map, vec2(q2.x / uPx, 1.0 - q2.y / uPx)).a;
  }
  float As = 1.0 - ps, Ap = 1.0 - pp;
  vec3 U = uPapel * Ap + uSombCor.rgb * As * (1.0 - Ap);
  float Ua = Ap + As * (1.0 - Ap);
  vec3 F = P + U * (1.0 - a);
  float Fa = a + Ua * (1.0 - a);
  vec3 cor = Fa > 0.0 ? F / Fa : vec3(0.0);
  // as contas são em sRGB, como no canvas; o resto do shader trabalha em linear
  diffuseColor *= vec4(sRGBTransferEOTF(vec4(cor, 1.0)).rgb, Fa);
#endif
`;
const PARS = /* glsl */`
uniform float uPx, uFoto, uContr, uBril, uCorF, uDesg, uGastoN, uPontosF, uPontosN, uFibraN, uBorda;
uniform int uLados;
uniform vec3 uClaro, uEscuro, uPapel;
uniform vec2 uSomb;
uniform vec4 uSombCor;
uniform sampler2D tGasto, tPontos, tFibra;
float colLum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
vec3 colClip(vec3 c) {
  float l = colLum(c), n = min(min(c.r, c.g), c.b), x = max(max(c.r, c.g), c.b);
  if (n < 0.0) c = l + (c - l) * l / max(l - n, 1e-5);
  if (x > 1.0) c = l + (c - l) * (1.0 - l) / max(x - l, 1e-5);
  return c;
}
vec3 colSetLum(vec3 c, float l) { return colClip(c + (l - colLum(c))); }
`;

// Prepara o material do atleta (MeshBasicMaterial com o canvas como map) para fazer o acabamento.
export function acabamentoNaPlaca(material) {
  const tx = texturas();
  const u = {
    uPx: { value: 256 }, uFoto: { value: 0 }, uContr: { value: 1.3 }, uBril: { value: 1.08 }, uCorF: { value: 0.5 },
    uClaro: { value: new THREE.Vector3() }, uEscuro: { value: new THREE.Vector3() },
    uDesg: { value: 0 }, tGasto: { value: tx.gasto.tex }, uGastoN: { value: 96 },
    uPontosF: { value: 0 }, tPontos: { value: tx.pontos.tex }, uPontosN: { value: 10 },
    tFibra: { value: tx.fibra.tex }, uFibraN: { value: 64 },
    uBorda: { value: 5 }, uLados: { value: 9 }, uSomb: { value: new THREE.Vector2(4, 5) },
    uSombCor: { value: new THREE.Vector4(40 / 255, 18 / 255, 10 / 255, 0.45) }, uPapel: { value: new THREE.Vector3() },
  };
  material.userData.acabamento = u;
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + PARS)
      .replace('#include <map_fragment>', FRAG);
  };
  material.customProgramCacheKey = () => 'colagem-acabamento';
  material.needsUpdate = true;
  return u;
}

// A cada quadro: parâmetros atuais de src/data/colagem.js (o editor visual muda na hora) e o que vale
// para este atleta (fl = { foto, desgaste } devolvido por pintaCorpo).
export function atualizaAcabamento(material, fl, W = 256) {
  const u = material.userData.acabamento;
  if (!u) return;
  const tx = texturas(), sc = W / 256;
  const R = COL.recorte || {}, ht = COL.reticulaAtleta || {}, F = (COL.visualAtletas || {}).foto || {};
  u.uPx.value = W;
  u.uFoto.value = fl.foto ? 1 : 0;
  u.uContr.value = F.contraste ?? 1.3; u.uBril.value = F.brilho ?? 1.08; u.uCorF.value = F.cor ?? 0.5;
  u.uClaro.value.copy(hex3(F.claro, '#f4ecd8')); u.uEscuro.value.copy(hex3(F.escuro, '#1d1a2b'));
  u.uDesg.value = fl.desgaste || 0; u.tGasto.value = tx.gasto.tex; u.uGastoN.value = tx.gasto.canvas.width;
  u.uPontosF.value = ht.forca > 0 ? ht.forca : 0; u.tPontos.value = tx.pontos.tex; u.uPontosN.value = tx.pontos.canvas.width;
  u.tFibra.value = tx.fibra.tex; u.uFibraN.value = tx.fibra.canvas.width;
  u.uBorda.value = (R.borda ?? 5) * sc; u.uLados.value = Math.min(32, Math.max(4, Math.round(R.lados || 9)));
  u.uSomb.value.set((R.sombraX ?? 4) * sc, (R.sombraY ?? 5) * sc);
  const s = corCss(R.sombraCor, 'rgba(40,18,10,0.45)'); u.uSombCor.value.set(s[0], s[1], s[2], s[3]);
  const p = corCss(R.cor, '#fbf6e8'); u.uPapel.value.set(p[0], p[1], p[2]);
}
