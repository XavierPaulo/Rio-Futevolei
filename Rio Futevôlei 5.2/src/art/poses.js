import { P } from '../config.js';
import { V5 } from '../v5.js';
import KF from '../data/golpes-poses.js';
import { poseDosKeys } from './keyframes.js';

// Ângulos em radianos. Membros: 0 = apontando para baixo, + = para a frente.
// torso/neck: + = inclina para a frente. bodyRot: + = gira para a frente (horário).
export const base = () => ({
  rootX: 0, rootY: 0, bodyRot: 0, torso: 0.05, neck: 0,
  legF: { hip: 0.12, knee: 0.18 }, legB: { hip: -0.12, knee: 0.18 },
  armF: { sh: 0.35, el: 0.6 }, armB: { sh: -0.3, el: 0.6 },
  face: 'smile',
});

const clamp01 = v => Math.max(0, Math.min(1, v));
const easeOut = k => 1 - (1 - k) * (1 - k);

// Fórmulas originais dos golpes (antes dos keyframes). Ficam para comparar no editor de Movimentos e valem
// quando os keyframes estão desligados (src/data/golpes-poses.js → ligado: false) ou faltam para o golpe.
export function swingPoseOriginal(p, anim, u) {
  switch (anim) {
    case 'kick':
    case 'poke': {
      const amp = anim === 'poke' ? 0.65 : 1;
      if (u < 0.25) {
        const k = u / 0.25;
        p.legF.hip = -0.5 * k * amp; p.legF.knee = 0.3 + 0.9 * k;
      } else if (u < 0.55) {
        const k = easeOut((u - 0.25) / 0.3);
        p.legF.hip = (-0.5 + 1.9 * k) * amp; p.legF.knee = 1.2 * (1 - k);
        p.face = 'shout';
      } else {
        const k = (u - 0.55) / 0.45;
        p.legF.hip = 1.4 * amp * (1 - k) + 0.3 * k; p.legF.knee = 0.3 * k;
      }
      p.torso = -0.25 * Math.sin(Math.PI * u) * amp;
      p.armF = { sh: 1.3, el: 0.4 }; p.armB = { sh: -1.1, el: 0.4 };
      p.legB = { hip: -0.15, knee: 0.35 };
      p.rootY = 3;
      break;
    }
    case 'thigh': { // 5.0: coxa — joelho sobe e a coxa empurra a bola para cima
      const k = Math.sin(Math.PI * u);
      p.legF = { hip: 1.5 * k + 0.1, knee: 1.7 * k + 0.2 }; p.legB = { hip: -0.1, knee: 0.3 };
      p.torso = -0.15 * k; p.armF = { sh: 0.9, el: 0.6 }; p.armB = { sh: -0.9, el: 0.6 };
      p.rootY = 3 * k;
      if (u > 0.2 && u < 0.6) p.face = 'shout';
      break;
    }
    case 'chest': {
      const k = Math.sin(Math.PI * u);
      p.torso = -0.55 * k; p.neck = 0.35 * k;
      p.armF = { sh: -0.9, el: 0.6 }; p.armB = { sh: -1.2, el: 0.6 };
      p.legF = { hip: 0.45, knee: 0.7 }; p.legB = { hip: -0.1, knee: 0.6 };
      p.rootY = 7 * k;
      if (u > 0.2 && u < 0.6) p.face = 'shout';
      break;
    }
    case 'shoulder': {
      const k = Math.sin(Math.PI * u);
      p.torso = 0.35 * k; p.bodyRot = -0.2 * k;
      p.armF = { sh: -0.2, el: 0.2 }; p.armB = { sh: -1.3, el: 0.5 };
      p.legF = { hip: 0.35, knee: 0.5 }; p.legB = { hip: -0.3, knee: 0.4 };
      p.rootY = 5 * k;
      if (u > 0.2 && u < 0.6) p.face = 'shout';
      break;
    }
    case 'header': {
      p.neck = u < 0.3 ? -0.5 * (u / 0.3) : -0.5 + 1.1 * clamp01((u - 0.3) / 0.2);
      p.torso = p.neck * 0.45;
      p.armF = { sh: 1.4, el: 0.3 }; p.armB = { sh: -1.4, el: 0.3 };
      p.legF = { hip: 0.6, knee: 1.2 }; p.legB = { hip: 0.1, knee: 1.1 };
      if (u > 0.25) p.face = 'shout';
      break;
    }
    case 'shark': {
      // Shark Attack como no futevôlei real (referência: "Shark ataque: passo a passo",
      // Futevôlei do Rafinha, 2:12–2:15). O joelho já veio armado no ar (preparação);
      // aqui: 1) o corpo tomba para trás e a perna estica para cima;
      //       2) de cabeça para baixo, a sola desce sobre a bola por cima da rede;
      //       3) um braço vai à areia e o atleta entra no rolamento de costas.
      // Ângulos em "mundo" (0 = para baixo, π = para cima, + = para a rede) convertidos para o
      // corpo girado: local = mundo + bodyRot.
      const ext = clamp01(u / 0.3), hit = clamp01((u - 0.3) / 0.25), roll = clamp01((u - 0.55) / 0.45);
      const r = -0.45 - 0.95 * ext - 0.6 * hit - 0.5 * roll;            // corpo deitando e passando da horizontal
      const legWorld = 2.2 + 0.85 * ext - 0.5 * hit - 0.3 * roll;       // frente-cima → vertical → desce na bola
      p.bodyRot = r;
      p.torso = -0.15; p.neck = 0.45;                                    // queixo no peito, olho na bola
      p.legF = { hip: legWorld + r, knee: 0.05 + 0.35 * roll };
      p.legB = { hip: 0.7, knee: 1.4 };                                  // perna de apoio dobrada embaixo
      p.armB = { sh: -0.25 + r, el: 0.1 };                               // braço de trás vai à areia
      p.armF = { sh: 2.3 + r - 0.8 * hit, el: 0.4 };                     // braço da frente equilibra
      p.face = 'shout';
      break;
    }
    case 'bicicleta': {
      const r = clamp01(u / 0.45);
      p.bodyRot = -2.7 * r;
      const swap = u > 0.35;
      p.legF = { hip: swap ? 2.9 : 0.4, knee: swap ? 0.05 : 0.8 };
      p.legB = { hip: swap ? 0.3 : 2.2, knee: swap ? 0.7 : 0.2 };
      p.armF = { sh: 2.0, el: 0.2 }; p.armB = { sh: -2.0, el: 0.2 };
      p.face = 'shout';
      break;
    }
    case 'sarrada': {
      // quadril para a frente, tronco para trás, braços para cima
      const k = Math.sin(Math.PI * clamp01(u / 0.6));
      p.rootX = 12 * k; p.torso = -0.55 * k; p.neck = 0.3 * k;
      p.legF = { hip: 0.5 * k, knee: 0.9 * k }; p.legB = { hip: -0.5 * k, knee: 0.8 * k };
      p.armF = { sh: 2.7 * k, el: 0.3 }; p.armB = { sh: -2.7 * k, el: 0.3 };
      p.face = 'shout';
      break;
    }
    case 'escorpiao': {
      // corpo mergulha para a frente e o calcanhar vem por cima da cabeça
      const r = clamp01(u / 0.4);
      p.bodyRot = 0.95 * r;
      p.legF = { hip: -2.5 * r, knee: 1.1 * r };
      p.legB = { hip: -1.2 * r, knee: 0.9 * r };
      p.armF = { sh: 1.3, el: 0.2 }; p.armB = { sh: 1.0, el: 0.2 };
      p.face = 'shout';
      break;
    }
    case 'meia': {
      const r = clamp01(u / 0.4);
      p.bodyRot = -1.4 * r;
      p.legF = { hip: 0.4 + 2.0 * r, knee: 0.1 };
      p.legB = { hip: -0.2, knee: 0.6 };
      p.armF = { sh: 1.9, el: 0.2 }; p.armB = { sh: -1.9, el: 0.2 };
      p.face = 'shout';
      break;
    }
  }
  return p;
}

// Postura de preparação ("telegrafia"): cada golpe tem uma silhueta própria,
// para que o adversário consiga ler o que vem. k = intensidade 0..1.
export function windupPoseOriginal(p, anim, k, air = false) {
  switch (anim) {
    case 'kick': // chute: perna armada lá atrás, braços abertos
      p.legF = { hip: -0.8 * k, knee: 1.35 * k }; p.legB = { hip: 0.1, knee: 0.45 * k };
      p.torso = -0.22 * k; p.armF = { sh: 1.3 * k, el: 0.4 }; p.armB = { sh: -1.4 * k, el: 0.4 };
      p.rootY = 4 * k;
      break;
    case 'poke': // toque curto: perna levantada de leve, corpo solto
      p.legF = { hip: 0.6 * k, knee: 1.15 * k }; p.legB = { hip: -0.1, knee: 0.35 * k };
      p.torso = 0.12 * k; p.armF = { sh: 0.7 * k, el: 0.9 }; p.armB = { sh: -0.7 * k, el: 0.9 };
      p.rootY = 2 * k;
      break;
    case 'thigh': // coxa: joelho já subindo
      p.legF = { hip: 0.9 * k, knee: 1.3 * k }; p.legB = { hip: -0.1, knee: 0.3 * k };
      p.armF = { sh: 0.8 * k, el: 0.6 }; p.armB = { sh: -0.8 * k, el: 0.6 };
      p.rootY = 2 * k;
      break;
    case 'chest': // domínio de peito: peito estufado, braços para trás
      p.torso = -0.48 * k; p.neck = 0.28 * k;
      p.armF = { sh: -1.2 * k, el: 0.3 }; p.armB = { sh: -1.6 * k, el: 0.3 };
      p.legF = { hip: 0.4 * k, knee: 0.75 * k }; p.legB = { hip: -0.15, knee: 0.65 * k };
      p.rootY = 7 * k;
      break;
    case 'shoulder': // ombro: tronco torcido, ombro da frente baixo
      p.torso = 0.32 * k; p.bodyRot = -0.3 * k;
      p.armF = { sh: -0.4 * k, el: 0.2 }; p.armB = { sh: -1.6 * k, el: 0.5 };
      p.legF = { hip: 0.35 * k, knee: 0.55 * k }; p.legB = { hip: -0.3 * k, knee: 0.5 * k };
      p.rootY = 5 * k;
      break;
    case 'header': // cabeçada: cabeça puxada para trás, joelhos flexionados
      p.neck = -0.65 * k; p.torso = -0.2 * k;
      p.armF = { sh: 1.6 * k, el: 0.3 }; p.armB = { sh: -1.6 * k, el: 0.3 };
      p.legF = { hip: 0.5 * k, knee: 1.05 * k }; p.legB = { hip: 0.05, knee: 0.95 * k };
      p.rootY = 8 * k;
      break;
    case 'shark':
      if (!air) {
        // no chão: passada baixa, perna de trás esticada para trás (armação do salto)
        p.legF = { hip: 0.65 * k, knee: 1.15 * k }; p.legB = { hip: -0.95 * k, knee: 0.15 * k };
        p.torso = 0.18 * k;
        p.armF = { sh: 0.9 * k, el: 0.5 }; p.armB = { sh: -0.7 * k, el: 0.5 };
        p.rootY = 12 * k;
      } else {
        // no ar: joelho da perna de ataque armado, corpo começando a tombar, braços para cima
        p.legF = { hip: 1.75 * k, knee: 1.8 * k }; p.legB = { hip: -0.2, knee: 0.9 * k };
        p.torso = -0.3 * k; p.bodyRot = -0.35 * k;
        p.armF = { sh: 2.8 * k, el: 0.3 }; p.armB = { sh: 2.5 * k, el: 0.4 };
      }
      break;
    case 'bicicleta': // bicicleta: corpo tombando para trás, pernas encolhidas
      p.bodyRot = -0.75 * k;
      p.legF = { hip: 1.2 * k, knee: 1.5 * k }; p.legB = { hip: 1.7 * k, knee: 1.2 * k };
      p.armF = { sh: 2.4 * k, el: 0.3 }; p.armB = { sh: -2.4 * k, el: 0.3 };
      break;
    case 'sarrada': // sarrada: quadril recolhido, pronto para empurrar
      p.rootX = -6 * k; p.torso = 0.3 * k;
      p.legF = { hip: 0.4 * k, knee: 0.9 * k }; p.legB = { hip: -0.4 * k, knee: 0.9 * k };
      p.armF = { sh: 1.2 * k, el: 1.0 }; p.armB = { sh: -1.2 * k, el: 1.0 };
      p.rootY = 8 * k;
      break;
    case 'escorpiao': // escorpião: corpo inclinado para a frente, calcanhar já subindo
      p.bodyRot = 0.35 * k;
      p.legF = { hip: -1.0 * k, knee: 1.2 * k }; p.legB = { hip: 0.2, knee: 0.8 * k };
      p.armF = { sh: 1.5 * k, el: 0.3 }; p.armB = { sh: -1.5 * k, el: 0.3 };
      break;
    case 'meia': // meia-bicicleta: corpo de lado, perna armada
      p.bodyRot = -0.45 * k;
      p.legF = { hip: 1.3 * k, knee: 1.25 * k }; p.legB = { hip: -0.2, knee: 0.7 * k };
      p.armF = { sh: 2.0 * k, el: 0.3 }; p.armB = { sh: -2.0 * k, el: 0.3 };
      break;
  }
  p.face = 'focus';
  return p;
}

// 5.0 Movimentos: o golpe e a preparação vêm dos keyframes (src/data/golpes-poses.js; editor: docs/editor-movimentos.html)
function aplica(p, q) {
  p.rootX = q.rootX; p.rootY = q.rootY; p.bodyRot = q.bodyRot; p.torso = q.torso; p.neck = q.neck;
  p.legF = q.legF; p.legB = q.legB; p.armF = q.armF; p.armB = q.armB; p.face = q.face;
  return p;
}
const golpeKF = anim => KF && KF.ligado !== false && KF.golpes ? KF.golpes[anim] : null;
// faixa de keyframes: 'golpe' | 'prep' (preparação) | 'prepAr' (preparação no ar, só o shark)
export function faixaDe(anim, faixa) {
  const g = golpeKF(anim);
  if (!g) return null;
  const f = faixa === 'prepAr' ? (g.prepAr && g.prepAr.length ? g.prepAr : g.prep) : g[faixa];
  return f && f.length ? { keys: f, curva: g.curva || 'suave' } : null;
}
function swingPose(p, anim, u) {
  const f = faixaDe(anim, 'golpe');
  return f ? aplica(p, poseDosKeys(f.keys, u, f.curva, p)) : swingPoseOriginal(p, anim, u);
}
function windupPose(p, anim, k, air = false) {
  const f = faixaDe(anim, air && anim === 'shark' ? 'prepAr' : 'prep');
  return f ? aplica(p, poseDosKeys(f.keys, k, f.curva, p)) : windupPoseOriginal(p, anim, k, air);
}

// ---------- 5.0 Movimentos: as outras animações do corpo, também em keyframes ----------
// (src/data/golpes-poses.js → animacoes; editor: docs/editor-movimentos.html)
//   'ciclo'     — repete sem parar; uma volta leva "duracao" segundos (editável)
//   'corrida'   — repete no ritmo das passadas (acompanha a velocidade do atleta); o último número é só a prévia do editor
//   'progresso' — do começo ao fim de um estado do jogo (levantar, cambalear); a duração vem do jogo (prévia do editor)
const TAU = Math.PI * 2;
export const ANIMACOES = [
  ['parado', 'Parado (respirando)', 'ciclo', TAU / 3],
  ['correndo', 'Correndo', 'corrida', 0.5],
  ['correndoTras', 'Correndo de costas', 'corrida', 0.5],
  ['noAr', 'No ar (pulo)', 'ciclo', 2],
  ['comemorando', 'Comemorando', 'ciclo', Math.PI / 6],
  ['triste', 'Triste', 'ciclo', 2],
  ['carrinho', 'Carrinho', 'ciclo', 2],
  ['caidoFrente', 'Caído de bruços', 'ciclo', 2],
  ['caidoCostas', 'Caído de costas', 'ciclo', 2],
  ['levantando', 'Levantando (de joelhos)', 'progresso', 1],
  ['cambaleio', 'Cambaleando (empurrado)', 'progresso', 0.45],
  ['sentado', 'Sentado na cadeira (pausa técnica)', 'ciclo', 3], // 5.2: pausa técnica no guarda-sol (src/banco.js)
];
const ANIM = Object.fromEntries(ANIMACOES.map(a => [a[0], a]));

function runLegs(p, ph) {
  p.legF = { hip: 0.8 * Math.sin(ph), knee: 0.2 + 0.9 * Math.max(0, Math.sin(ph + 1.6)) };
  p.legB = { hip: 0.8 * Math.sin(ph + Math.PI), knee: 0.2 + 0.9 * Math.max(0, Math.sin(ph + Math.PI + 1.6)) };
  p.rootY = -3 * Math.abs(Math.cos(ph));
}

// 5.0: incapacitado — de joelhos se levantando (depois de um especial pulando ou de um carrinho).
// u = 0 (de joelhos) … 1 (de pé); src/data/partida5.js → incapacitado
const mix = (a, b, k) => a + (b - a) * k;
const suave = u => u * u * (3 - 2 * u);
function kneelPose(p, u, t) {
  const k = suave(u);
  const st = base();
  // de joelhos: perna de trás com o joelho na areia, perna da frente dobrada com o pé no chão,
  // tronco inclinado, mão da frente apoiada no joelho
  p.rootY = mix(25, st.rootY, k) + (1 - k) * Math.sin(t * 5) * 0.8; // respiração ofegante
  p.torso = mix(0.42, st.torso, k);
  p.neck = mix(0.25, st.neck, k);
  p.legF = { hip: mix(1.45, st.legF.hip, k), knee: mix(1.45, st.legF.knee, k) };
  p.legB = { hip: mix(0.05, st.legB.hip, k), knee: mix(1.55, st.legB.knee, k) };
  p.armF = { sh: mix(0.95, st.armF.sh, k), el: mix(0.35, st.armF.el, k) };
  p.armB = { sh: mix(-0.15, st.armB.sh, k), el: mix(0.25, st.armB.el, k) };
  p.face = k < 0.6 ? 'dizzy' : 'focus';
  return p;
}
// 5.0: cambaleio para trás (empurrão do especial de ataque sem especial de defesa).
// u = 0 (começo do empurrão) … 1 (fim, já afundando para ajoelhar). src/data/partida5.js → contraEspecial
function staggerPose(p, u, t) {
  const kp = kneelPose(base(), 0, t), sink = Math.max(0, (u - 0.6) / 0.4); // no fim afunda para os joelhos
  const step = Math.sin(u * Math.PI * 3); // passos curtos e tortos para trás
  const flail = Math.sin(t * 14);
  p.torso = mix(-0.4 + 0.08 * Math.sin(t * 9), kp.torso, sink); // tronco jogado para trás, balançando
  p.neck = mix(-0.35, kp.neck, sink);
  p.rootX = Math.sin(t * 9) * 1.2 * (1 - sink);
  p.rootY = mix(2 + 3 * Math.abs(step), kp.rootY, sink);
  p.legF = { hip: mix(0.35 + 0.35 * step, kp.legF.hip, sink), knee: mix(0.35 + 0.25 * Math.max(0, step), kp.legF.knee, sink) };
  p.legB = { hip: mix(-0.35 - 0.35 * step, kp.legB.hip, sink), knee: mix(0.35 + 0.25 * Math.max(0, -step), kp.legB.knee, sink) };
  p.armF = { sh: mix(2.3 + 0.5 * flail, kp.armF.sh, sink), el: mix(0.5, kp.armF.el, sink) }; // braços abanando
  p.armB = { sh: mix(-2.1 - 0.5 * flail, kp.armB.sh, sink), el: mix(0.5, kp.armB.el, sink) };
  p.face = 'dizzy';
  return p;
}

// Fórmulas originais das animações (antes dos keyframes), com u = 0…1 (uma volta do ciclo ou o estado inteiro).
// Ficam para comparar no editor de Movimentos e valem quando os keyframes estão desligados ou faltam.
export function animacaoOriginal(id, u) {
  const p = base();
  switch (id) {
    case 'parado': {
      const s = Math.sin(u * TAU);
      p.rootY = s * 1.5; p.armF.sh = 0.35 + s * 0.05; p.armB.sh = -0.3 - s * 0.05;
      return p;
    }
    case 'correndo': case 'correndoTras': {
      const ph = u * TAU;
      runLegs(p, ph);
      p.armF = { sh: -0.8 * Math.sin(ph), el: 1.2 }; p.armB = { sh: 0.8 * Math.sin(ph), el: 1.2 };
      p.torso = id === 'correndoTras' ? -0.08 : 0.22;
      return p;
    }
    case 'noAr':
      p.legF = { hip: 1.0, knee: 1.6 }; p.legB = { hip: 0.4, knee: 1.4 };
      p.armF = { sh: 2.2, el: 0.3 }; p.armB = { sh: -2.2, el: 0.3 };
      p.torso = 0.1;
      return p;
    case 'comemorando':
      p.rootY = -Math.abs(Math.sin(u * Math.PI)) * 14;
      p.armF = { sh: 2.8, el: 0.3 }; p.armB = { sh: -2.8, el: 0.3 };
      p.legF = { hip: 0.3, knee: 0.6 }; p.legB = { hip: -0.3, knee: 0.6 };
      p.face = 'happy';
      return p;
    case 'triste':
      p.neck = 0.45; p.torso = 0.15;
      p.armF = { sh: 0.05, el: 0.1 }; p.armB = { sh: -0.05, el: 0.1 };
      p.face = 'sad';
      return p;
    case 'carrinho': {
      // corpo deitado para trás, perna da frente esticada rente à areia, perna de trás dobrada, braço de trás apoiando no chão
      const r = -1.2;
      p.bodyRot = r; p.rootY = 62;
      p.torso = 0; p.neck = 0.55;
      p.legF = { hip: Math.PI / 2 + r + 0.05, knee: 0 };
      p.legB = { hip: 0.35 + r + 1.0, knee: 1.1 };
      p.armB = { sh: -0.35 + r, el: 0.2 };
      p.armF = { sh: 2.3 + r, el: 0.5 };
      p.face = 'shout';
      return p;
    }
    case 'caidoFrente': case 'caidoCostas': {
      const back = id === 'caidoCostas';
      p.bodyRot = back ? -1.5 : 1.5;
      p.rootY = 46;
      p.legF = { hip: 0.2, knee: 0.3 }; p.legB = { hip: -0.2, knee: 0.5 };
      p.armF = { sh: back ? 1.4 : 2.6, el: 0.4 }; p.armB = { sh: back ? -1.2 : 2.3, el: 0.4 };
      p.face = 'dizzy';
      return p;
    }
    case 'levantando': return kneelPose(p, u, 0); // a respiração ofegante entra por cima, no jogo
    case 'cambaleio': return staggerPose(p, u, u * 0.45);
    case 'sentado': { // 5.2: sentado na cadeira de praia, encostado, com o copo na mão da frente
      const r = Math.sin(u * TAU) * 0.5, D = Math.PI / 180;
      p.rootX = -4; p.rootY = 20 + r; p.torso = -14 * D; p.neck = 5 * D;
      p.legF = { hip: 82 * D, knee: 70 * D }; p.legB = { hip: 74 * D, knee: 78 * D };
      p.armF = { dx: 4, dy: 2, sh: (12 + r * 2) * D, el: 95 * D }; p.armB = { dx: 0, dy: 1, sh: 10 * D, el: 70 * D };
      return p;
    }
  }
  return p;
}
const animKF = id => KF && KF.ligado !== false && KF.animacoes ? KF.animacoes[id] : null;
export const duracaoAnim = id => { const a = animKF(id); return a && a.duracao > 0 ? a.duracao : ANIM[id][3]; };
// pose de uma animação no instante u (ciclos dão a volta; 'progresso' fica entre 0 e 1)
export function animacao(id, u) {
  const ciclo = ANIM[id][2] !== 'progresso', a = animKF(id);
  if (a && a.keys && a.keys.length) return poseDosKeys(a.keys, ciclo ? u : clamp01(u), a.curva || 'suave', base(), ciclo);
  return animacaoOriginal(id, ciclo ? u - Math.floor(u) : clamp01(u));
}
const noTempo = (id, t) => animacao(id, t / duracaoAnim(id));
// de joelhos se levantando, com a respiração ofegante por cima (some ao ficar de pé)
function levantar(p, u, t) {
  aplica(p, animacao('levantando', u));
  p.rootY += (1 - suave(clamp01(u))) * Math.sin(t * 5) * 0.8;
  return p;
}

const INCAP = new Set(['special', 'dive']);
export function poseFor(pl, time) {
  const p = base();
  const t = time + pl.idx * 0.7 + pl.team * 1.3;
  const sw = pl.swing;
  const inc = V5.incapacitado || {};
  // 5.2: pausa técnica no guarda-sol — sentado na cadeira (src/banco.js), com o copo de mate ou suco na mão
  if (pl.banco === 'sentado') { aplica(p, noTempo('sentado', t)); p.copo = pl.copo || null; return p; }

  // 5.0: parado ao aterrissar depois de um pulo (qualquer pulo, se incapacitado.pulo; sempre depois de um especial
  // pulando ou do empurrão do especial): de joelhos se levantando
  const landKneel = pl.landCause === 'special' || pl.landCause === 'contra' || inc.pulo !== false;
  if (inc.ativo !== false && pl.state === 'ground' && pl.landT > 0 && landKneel && pl.landTotal > 0) {
    return levantar(p, 1 - Math.max(0, Math.min(1, pl.landT / pl.landTotal)), t);
  }
  // 5.0: empurrado pelo especial de ataque sem especial de defesa: cambaleia para trás com cara de tonto
  if ((V5.contraEspecial || {}).cambaleio !== false && pl.state === 'ground' && pl.pushT > 0 && pl.pushCause === 'contra' && pl.pushTotal > 0) {
    return aplica(p, animacao('cambaleio', 1 - Math.max(0, Math.min(1, pl.pushT / pl.pushTotal))));
  }
  // 5.0: no chão depois de um especial pulando ou de um carrinho: deitado e, depois, de joelhos se levantando
  if (inc.ativo !== false && pl.state === 'down' && INCAP.has(pl.downCause) && pl.downTotal > 0) {
    const u = 1 - Math.max(0, Math.min(1, pl.timer / pl.downTotal)), lie = Math.max(0, Math.min(0.9, +(inc.deitado ?? 0.3)));
    if (u >= lie) {
      // começa a levantar: um instante sentando (do deitado para os joelhos), depois sobe
      const v = (u - lie) / (1 - lie), sit = 0.25;
      if (v < sit) {
        const k = v / sit, kp = levantar(base(), 0, t), dp = noTempo(pl.downKind === 'back' ? 'caidoCostas' : 'caidoFrente', t);
        p.bodyRot = mix(dp.bodyRot, kp.bodyRot, k); p.rootX = mix(dp.rootX, kp.rootX, k); p.rootY = mix(dp.rootY, kp.rootY, k);
        p.torso = mix(dp.torso, kp.torso, k); p.neck = kp.neck;
        p.legF = { hip: mix(dp.legF.hip, kp.legF.hip, k), knee: mix(dp.legF.knee, kp.legF.knee, k) };
        p.legB = { hip: mix(dp.legB.hip, kp.legB.hip, k), knee: mix(dp.legB.knee, kp.legB.knee, k) };
        p.armF = kp.armF; p.armB = kp.armB; p.face = 'dizzy';
        return p;
      }
      return levantar(p, (v - sit) / (1 - sit), t);
    }
  }

  if (pl.state === 'down') return aplica(p, noTempo(pl.downKind === 'back' ? 'caidoCostas' : 'caidoFrente', t));
  if (pl.state === 'dive') return aplica(p, noTempo('carrinho', t));
  if (sw && sw.anim && sw.kind !== 'dive') {
    swingPose(p, sw.anim, clamp01(sw.t / P.swingTotal));
    if (pl.state === 'air' && (sw.anim === 'kick' || sw.anim === 'poke')) p.legB = { hip: 0.5, knee: 1.3 };
    return p;
  }
  if (pl.telegraph) {
    const k = Math.min(1, 0.35 + (pl.holdT || 0) / 0.25);
    windupPose(p, pl.telegraph, k, pl.state === 'air');
    // correndo até a bola: pernas continuam correndo, o tronco já mostra o golpe
    const legMove = ['kick', 'poke', 'shark', 'meia', 'bicicleta', 'escorpiao', 'sarrada'].includes(pl.telegraph);
    if (pl.state === 'ground' && pl.speed > 1.5 && !legMove) {
      const r = animacao('correndo', pl.runPhase / TAU);
      p.legF = r.legF; p.legB = r.legB; p.rootY = r.rootY;
    }
    if (k >= 1) p.rootX = Math.sin(t * 40) * 0.6; // tensão
    return p;
  }
  if (pl.state === 'air') {
    aplica(p, noTempo('noAr', t));
    if (pl.hold) p.face = 'focus';
    else base5(p, 'noAr', t / duracaoAnim('noAr'));
    return p;
  }
  if (pl.mood === 'happy') return base5(aplica(p, noTempo('comemorando', t)), 'comemorando', t / duracaoAnim('comemorando'));
  if (pl.mood === 'sad') return base5(aplica(p, noTempo('triste', t)), 'triste', t / duracaoAnim('triste'));
  if (pl.speed > 0.6) { const id = pl.vx * pl.facing < -0.5 ? 'correndoTras' : 'correndo'; return base5(aplica(p, animacao(id, pl.runPhase / TAU)), id, pl.runPhase / TAU); }
  return base5(aplica(p, noTempo('parado', t)), 'parado', t / duracaoAnim('parado'));
}
// 5.0 desempenho: marca na pose que ela é só uma animação de base (anim = id, animU = instante 0–1 da volta), para o
// desenho reaproveitar o quadro já pronto da folha do atleta (src/render.js → sprites; src/data/colagem.js → desempenho)
export const ANIM_BASE = ['parado', 'correndo', 'correndoTras', 'noAr', 'comemorando', 'triste'];
function base5(p, id, u) { p.anim = id; p.animU = u - Math.floor(u); return p; }
// pose de base pronta para desenhar a folha de quadros: a animação id no instante u (0–1)
export function poseBase(id, u) { return aplica(base(), animacao(id, u)); }
