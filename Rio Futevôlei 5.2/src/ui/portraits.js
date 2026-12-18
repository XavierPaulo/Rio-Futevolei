import { CHARACTERS } from '../art/characters.js';
import { drawAthlete } from '../art/draw.js';
import { poseFor } from '../art/poses.js';
import { settings } from './settings.js';
import { drawChibiHead } from '../art/chibi.js';
import COL from '../data/colagem.js';
import { drawCollageHead } from '../art/collage.js';
import { troca, arte, quandoArte, ARTES } from '../art/artes.js';

export const PLAYER_COLORS = { 1: '#ff4d6d', 2: '#3d8bff', 3: '#2fd36b', 4: '#ffb21a' }; // 5.0: J3 e J4

// Atleta "de mentira" só para desenhar poses fora da partida.
export function dummy(extra = {}) {
  return { idx: 0, team: 0, state: 'ground', speed: 0, runPhase: 0, hold: null, holdT: 0, telegraph: null, swing: null, mood: null, facing: 1, vx: 0, downKind: 'front', ...extra };
}

// Retrato de cada atleta (desenhado uma vez por estilo, como imagem).
const cache = {};
export function portrait(id) {
  const key = settings.art + ':' + id + ':' + (CHARACTERS[id].version || 0);
  if (!cache[key]) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    drawAthlete(c.getContext('2d'), CHARACTERS[id], poseFor(dummy(), 0.3), 0.3);
    cache[key] = c.toDataURL();
  }
  return cache[key];
}

// 5.0: só o rosto do atleta (ícone da barra de especial e dos efeitos no placar): desenha apenas a cabeça, com o
// mesmo código do jogo. No visual Colagem (o padrão) é a cabeça recortada da Colagem, igual à da quadra: cabeça
// enviada no editor de artes (ou a desenhada, com o rosto "de gente" e o jeito de cada atleta), foto de revista e
// borda de papel — nada do cartoon.
const faceCache = {};
const esperando = new Set();
let faceVer = 0; // muda quando chega uma cabeça enviada que ainda carregava (o HUD refaz os rostos)
export const faceIconVersion = () => faceVer;
export function faceIcon(id) {
  const ch = CHARACTERS[id];
  const key = settings.art + ':' + id + ':' + (ch.version || 0);
  if (faceCache[key]) return faceCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d');
  if (settings.art === 'colagem') {
    // cabeça enviada ainda carregando: quando ela chegar, os rostos guardados são refeitos
    const cod = [`personagens/pecas/${id}-cabeca`, 'personagens/pecas/todos-cabeca'].find(k => troca(k));
    if (cod && !arte(cod) && !esperando.has(cod)) {
      esperando.add(cod);
      quandoArte(cod, () => { esperando.delete(cod); for (const k of Object.keys(faceCache)) delete faceCache[k]; faceVer++; });
    }
    drawCollageHead(g, ch, (ARTES.iconeRosto || {})[id] || null); // 5.2: rosto no centro do círculo
    return (faceCache[key] = c.toDataURL());
  }
  const V = COL.visualAtletas || {}, per = (V.atletas || {})[id] || {};
  const look = { ...ch };
  if (per.tatuagem !== undefined) look.tattoo = per.tatuagem || null;
  g.translate(44, 56); g.scale(0.62, 0.62);
  drawChibiHead(g, look, 0, 'smile', 0.3, settings.art === 'cartoon' ? 1 : 0.6, null);
  return (faceCache[key] = c.toDataURL());
}
