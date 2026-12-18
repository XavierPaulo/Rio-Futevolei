// 5.0 Movimentos: converte as fórmulas originais (src/art/poses.js) em keyframes e grava src/data/golpes-poses.js.
// Uso: node tools/converter-golpes-keyframes.mjs          (só gera o que falta: golpes e animações já no arquivo ficam)
//      node tools/converter-golpes-keyframes.mjs --tudo   (refaz tudo a partir das fórmulas — apaga as edições!)
import fs from 'node:fs';
import { base, swingPoseOriginal, windupPoseOriginal, ANIMACOES, animacaoOriginal } from '../src/art/poses.js';
import { ajustarKeys, poseDosKeys, poseParaKey, CAMPOS, lerCampo } from '../src/art/keyframes.js';

const tudo = process.argv.includes('--tudo');
const arq = new URL('../src/data/golpes-poses.js', import.meta.url);
const atual = tudo ? {} : (await import(arq.href)).default || {};
const golpes = { ...(atual.golpes || {}) }, animacoes = { ...(atual.animacoes || {}) };

const GOLPES = ['kick', 'poke', 'thigh', 'chest', 'shoulder', 'header', 'shark', 'bicicleta', 'sarrada', 'escorpiao', 'meia'];
for (const a of GOLPES) {
  if (golpes[a]) continue;
  const g = { curva: 'suave' };
  g.golpe = ajustarKeys(u => swingPoseOriginal(base(), a, u));
  g.prep = ajustarKeys(k => windupPoseOriginal(base(), a, k, false));
  if (a === 'shark') g.prepAr = ajustarKeys(k => windupPoseOriginal(base(), a, k, true));
  golpes[a] = g;
  console.log('golpe', a, 'golpe:', g.golpe.length, 'prep:', g.prep.length, g.prepAr ? 'prepAr: ' + g.prepAr.length : '');
}
// maior diferença (graus / px) entre os keyframes e a fórmula
function erro(keys, fn, ciclo) {
  let e = 0;
  for (let i = 0; i < 400; i++) {
    const u = i / 400, a = poseParaKey(fn(u), u), b = poseParaKey(poseDosKeys(keys, u, 'suave', null, ciclo), u);
    for (const c of CAMPOS) e = Math.max(e, Math.abs(lerCampo(a, c[0]) - lerCampo(b, c[0])));
  }
  return e;
}
for (const [id, , tipo, dur] of ANIMACOES) {
  if (animacoes[id]) continue;
  const ciclo = tipo !== 'progresso', fn = u => animacaoOriginal(id, u);
  const keys = ajustarKeys(fn, { ciclo, tolGraus: 1, tolPx: 0.5, maxKeys: id === 'cambaleio' ? 30 : 16 });
  animacoes[id] = { curva: 'suave', ...(tipo === 'ciclo' ? { duracao: Math.round(dur * 1000) / 1000 } : {}), keys };
  console.log('animação', id, keys.length, 'keys · diferença máx.', erro(keys, fn, ciclo).toFixed(1));
}
const old = fs.readFileSync(arq, 'utf8'), m = old.match(/^export default/m);
fs.writeFileSync(arq, (m ? old.slice(0, m.index) : '') + 'export default ' + JSON.stringify({ ligado: atual.ligado !== false, golpes, animacoes }, null, 2) + ';\n');
