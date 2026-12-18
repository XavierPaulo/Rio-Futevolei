// 5.0 desempenho: folhas de quadros dos atletas. As poses de base (parado, correndo, correndo de costas, no ar,
// comemorando e triste — ANIM_BASE em src/art/poses.js) são desenhadas uma vez, quadro a quadro, e reaproveitadas:
// em vez de redesenhar o atleta a cada quadro do jogo, o desenho já pronto é mostrado de novo.
//   - Cada quadro é desenhado na primeira vez que é preciso (o mesmo custo de antes, só uma vez) e fica guardado:
//     depois de uma volta de cada animação, o atleta não é mais redesenhado nessas poses.
//   - Golpes, preparação, quedas, carrinho, levantar, cambalear e o pulo segurando continuam desenhados na hora
//     (duram pouco e misturam movimentos), e também o instante em que o atleta pisca.
//   - As folhas ficam guardadas entre as partidas (no Modo Evento, os 4 atletas ficam prontos de uma vez por todas);
//     no máximo MAX_ATLETAS atletas, saindo o usado há mais tempo.
//   - No estilo Caneta o traço "ferve" a cada quadro: ali o desenho continua sempre na hora.
//   - Desenho trocado (Criar Jogador, artes que acabaram de carregar, estilo): a folha é refeita.
// Ligado e quadros por volta em src/data/colagem.js → desempenho.sprites (editor de visual → Desempenho).
import * as THREE from 'three';
import COLAGEM from '../data/colagem.js';
import { drawAthlete } from './draw.js';
import { poseBase, duracaoAnim } from './poses.js';
import { piscando } from './chibi.js';
import { estadoArtes } from './artes.js';
import { settings } from '../ui/settings.js';

const MAX_ATLETAS = 8;
const CANVAS = 256; // o mesmo tamanho do desenho na hora (src/render.js)
const folhas = new Map(); // chave (estilo|atleta) → { sig, anims: { id: [quadro…] } } — em ordem de uso
const jsons = new WeakMap(); // atleta → { json, t } (o desenho do atleta conferido no máximo 1 vez por segundo)

export function spritesCfg() {
  const s = (COLAGEM.desempenho || {}).sprites || {};
  const q = Math.round(+s.quadros || 12);
  return { ligado: s.ligado !== false, quadros: Math.max(6, Math.min(24, q)) };
}

function jsonDe(ch) {
  const agora = performance.now();
  let j = jsons.get(ch);
  if (!j || agora - j.t > 1000) { j = { json: JSON.stringify(ch), t: agora }; jsons.set(ch, j); }
  return j.json;
}

function descarta(f) { for (const id in f.anims) for (const q of f.anims[id]) if (q) q.tex.dispose(); }

// textura pronta do quadro desta pose (ou null: desenhar na hora, como antes)
export function quadroDaFolha(ch, pose, time) {
  if (!pose.anim || settings.art === 'caneta') return null;
  const c = spritesCfg();
  if (!c.ligado || piscando(ch, time)) return null;
  const ea = estadoArtes();
  if (ea.pendentes > 0) return null; // artes ainda chegando: desenha na hora até tudo carregar
  const key = `${settings.art}|${ch.id || ch.name}`;
  const sig = `${ea.chegadas}|${c.quadros}|${jsonDe(ch)}`;
  let f = folhas.get(key);
  if (f && f.sig !== sig) { descarta(f); f = null; }
  if (f) folhas.delete(key); // vai para o fim (o usado mais recentemente)
  else f = { sig, anims: {} };
  folhas.set(key, f);
  if (folhas.size > MAX_ATLETAS) { const [k0, f0] = folhas.entries().next().value; descarta(f0); folhas.delete(k0); }

  const N = c.quadros;
  const i = Math.round(pose.animU * N) % N;
  const quadros = f.anims[pose.anim] ||= new Array(N).fill(null);
  let q = quadros[i];
  if (!q) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = CANVAS;
    // instante do desenho (balanço do cabelo) acompanhando a volta; nunca num instante em que o atleta pisca
    let tq = (i / N) * duracaoAnim(pose.anim);
    if (piscando(ch, tq)) tq += 2;
    drawAthlete(canvas.getContext('2d'), ch, poseBase(pose.anim, i / N), tq);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    q = quadros[i] = { tex };
  }
  return q.tex;
}
