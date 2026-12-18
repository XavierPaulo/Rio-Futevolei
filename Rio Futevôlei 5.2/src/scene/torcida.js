// 5.0: público no fundo da quadra durante a partida (lado do mar, z < 0): atletas dos CTs (nunca quem está
// jogando) andando de um lado para o outro e outros parados assistindo (respirando), que vibram (pulam com os
// braços para cima) a cada ponto. Desenhados como os atletas (mesmo estilo artístico), fora da quadra.
// Desempenho: cada pessoa é desenhada uma vez só, no começo da partida, numa folha de quadros (andando; parado
// respirando; vibrando) — durante a partida o jogo só troca o quadro mostrado, sem redesenhar nada.
// Números em src/data/partida5.js → publico (editor da Partida → aba Hitbox e regras → Público no fundo):
//   ligado      false = sem público
//   celular     false = sem público no celular / tablet (padrão: sem, para o jogo ficar mais leve)
//   andando     quantos passam andando (0–12)
//   assistindo  quantos ficam parados assistindo (0–16)
//   vibrar      segundos vibrando depois de cada ponto
//   distancia   a quantos m do centro da quadra (para o lado do mar) fica a fila de quem assiste
//   largura     largura (m) da fila de quem assiste
//   velocidade  velocidade de quem anda (m/s, cada um sorteia entre 75% e 125%)
//   quadros     quadros de cada movimento (passada e respiração; vibrando usa a metade) — mais = mais suave,
//               mas a folha de quadros demora mais para ficar pronta no começo da partida
import * as THREE from 'three';
import { CHARACTERS } from '../art/characters.js';
import { drawAthlete, isPen } from '../art/draw.js';
import { poseFor } from '../art/poses.js';
import { heightScale, V5 } from '../v5.js';
import { settings } from '../ui/settings.js';
import { MOBILE } from '../touch.js';
import { CT, CT_DUOS } from '../story/data.js'; // também registra os atletas dos CTs em CHARACTERS

const DEF = { ligado: true, celular: false, andando: 3, assistindo: 4, vibrar: 2.5, distancia: 7.6, largura: 18, velocidade: 1.2, quadros: 12 };
const CANVAS = 128; // menor que o dos atletas: o público fica longe
const POR_QUADRO = 3; // quadros desenhados por quadro do jogo enquanto a folha não fica pronta (sem engasgar)
const WALK_X = 26; // quem anda some neste x e volta do outro lado
const TAU = Math.PI * 2;
const num = (v, d, lo, hi) => { v = v === undefined || v === null || v === '' || !isFinite(+v) ? d : +v; return Math.max(lo, Math.min(hi, v)); };

export function publicoCfg() {
  const c = { ...DEF, ...(V5.publico || {}) };
  return {
    ligado: c.ligado !== false && (!MOBILE || c.celular === true), // 5.0: no celular, só com "celular: true"
    andando: Math.round(num(c.andando, DEF.andando, 0, 12)),
    assistindo: Math.round(num(c.assistindo, DEF.assistindo, 0, 16)),
    vibrar: num(c.vibrar, DEF.vibrar, 0, 10),
    distancia: num(c.distancia, DEF.distancia, 5.5, 13),
    largura: num(c.largura, DEF.largura, 4, 40),
    velocidade: num(c.velocidade, DEF.velocidade, 0.3, 4),
    quadros: Math.round(num(c.quadros, DEF.quadros, 4, 24)),
  };
}

// atletas dos CTs (as duplas das chaves do CT da Urca e a dupla de cada CT de bairro), sem repetir
function atletasDosCTs() {
  const times = [...((CT.urca && CT.urca.rounds) || []).map(r => r.team), ...Object.values(CT_DUOS)];
  return [...new Set(times.flat().filter(Boolean))].map(id => CHARACTERS[id]).filter(c => c && c.id);
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rascunho = document.createElement('canvas'); rascunho.width = rascunho.height = CANVAS; // cada quadro é desenhado aqui e copiado para a folha

export class Torcida {
  // root: grupo do Renderer (o público é desenhado nítido, como os atletas); spr: tamanho do desenho do estilo
  constructor(root, match, spr, shadowTex) {
    this.root = root; this.match = match; this.spr = spr; this.shadowTex = shadowTex;
    this.people = [];
    this.key = '';
  }

  build(cfg) {
    for (const p of this.people) { this.root.remove(p.mesh, p.shadow); p.tex.dispose(); p.mesh.geometry.dispose(); p.mesh.material.dispose(); p.shadow.geometry.dispose(); p.shadow.material.dispose(); }
    this.people = [];
    this.key = JSON.stringify(cfg) + settings.art;
    if (!cfg.ligado) return;
    // quem está na quadra nunca aparece no fundo; sem repetir (se faltar gente, o público fica menor)
    const inCourt = new Set(this.match.players.map(pl => pl.char && pl.char.id));
    const pool = shuffle(atletasDosCTs().filter(c => !inCourt.has(c.id)));
    const assistindo = Math.min(cfg.assistindo, pool.length), andando = Math.min(cfg.andando, pool.length - assistindo);
    const total = assistindo + andando;
    const pen = isPen(), brush = settings.art === 'pincel', spr = this.spr;
    const N = cfg.quadros, M = Math.max(4, Math.round(N / 2)); // passada / respiração · vibrando
    for (let i = 0; i < total; i++) {
      const char = pool[i];
      const walker = i >= assistindo;
      // folha de quadros: andando = N quadros da passada · parado = N da respiração + M vibrando
      const F = walker ? N : N + M, cols = Math.min(F, 8), rows = Math.ceil(F / cols);
      const sheet = document.createElement('canvas');
      sheet.width = CANVAS * cols; sheet.height = CANVAS * rows;
      const tex = new THREE.CanvasTexture(sheet);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; // sem mipmaps
      tex.repeat.set(1 / cols, 1 / rows);
      const geo = new THREE.PlaneGeometry(spr.size, spr.size);
      geo.translate(0, spr.size / 2 - spr.size * spr.feet / 256, 0);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: pen ? 0.12 : 0.35, side: THREE.DoubleSide }));
      mesh.visible = false; // aparece quando a folha estiver pronta
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ map: this.shadowTex, color: pen ? '#1d3fa0' : brush ? '#3a2a40' : '#ffffff', transparent: true, opacity: pen ? 0.5 : brush ? 0.6 : 0.9, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.visible = false;
      this.root.add(mesh, shadow);
      const p = { char, walker, mesh, shadow, tex, sheet, cols, rows, F, N, M, feito: 0, face: 1, cheer: 0, cheerDelay: 0, facing: 1,
        fase: Math.random() * TAU, off: i * 0.7 + (i % 2) * 1.3, quadro: -1 };
      if (walker) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        p.dir = dir;
        p.speed = cfg.velocidade * (0.75 + Math.random() * 0.5);
        p.x = -WALK_X + Math.random() * WALK_X * 2;
        p.z = -(cfg.distancia + 1.8 + Math.random() * 2.6);
      } else {
        const k = assistindo > 1 ? (i - (assistindo - 1) / 2) / (assistindo - 1) : 0;
        p.x = k * cfg.largura + (Math.random() - 0.5) * 0.8;
        p.z = -(cfg.distancia + Math.random() * 0.9);
      }
      this.people.push(p);
    }
  }

  // desenha o quadro f da folha de p (a mesma pose do jogo, com as fases fixas do quadro)
  desenhaQuadro(p, f) {
    const pl = { idx: 0, team: 0, char: p.char, state: 'ground', speed: 0, vx: 0, facing: 1, runPhase: 0, mood: null, swing: null, telegraph: null, landT: 0, pushT: 0 };
    let time = 0;
    if (p.walker) { pl.speed = 1.7; pl.vx = 1; pl.runPhase = (f / p.N) * TAU; } // passada (poseFor anda acima de 0,6)
    else if (f < p.N) time = (f / p.N) * TAU / 3; // respiração (parado: seno de 3 × tempo)
    else { pl.mood = 'happy'; time = ((f - p.N) / p.M) * Math.PI / 6; } // vibrando (pulo: |seno de 6 × tempo|)
    drawAthlete(rascunho.getContext('2d'), p.char, poseFor(pl, time), time);
    const g = p.sheet.getContext('2d'), c = f % p.cols, r = Math.floor(f / p.cols);
    g.clearRect(c * CANVAS, r * CANVAS, CANVAS, CANVAS);
    g.drawImage(rascunho, c * CANVAS, r * CANVAS);
  }

  // ponto marcado: quem assiste vibra (cada um começa num instante um pouco diferente)
  point(practice) {
    if (practice) return;
    const cfg = publicoCfg();
    for (const p of this.people) if (!p.walker) { p.cheerDelay = Math.random() * 0.35; p.cheer = cfg.vibrar; }
  }

  update(dt, time, cam, rig) {
    const cfg = publicoCfg();
    if (JSON.stringify(cfg) + settings.art !== this.key) this.build(cfg);
    // folhas de quadros ainda por fazer: poucos quadros por vez, para não engasgar o começo da partida
    let orc = POR_QUADRO;
    for (const p of this.people) {
      while (orc > 0 && p.feito < p.F) { this.desenhaQuadro(p, p.feito++); orc--; }
      if (p.feito >= p.F && !p.mesh.visible) { p.tex.needsUpdate = true; p.mesh.visible = p.shadow.visible = true; }
      if (orc <= 0) break;
    }
    const ball = this.match.ball && this.match.ball.pos;
    for (const p of this.people) {
      if (!p.mesh.visible) continue;
      let f;
      if (p.walker) {
        p.x += p.dir * p.speed * dt;
        const esq = Torcida.limiteEsq != null ? Math.max(-WALK_X, Torcida.limiteEsq) : -WALK_X; // 5.0 Urca 2: a mureta
        if (p.x > WALK_X) p.x = esq; else if (p.x < esq) p.x = WALK_X;
        p.facing = p.dir;
        p.fase = (p.fase + dt * p.speed * 4.2) % TAU; // mesmo ritmo da passada de antes
        f = Math.floor((p.fase / TAU) * p.N) % p.N;
      } else {
        if (p.cheerDelay > 0) p.cheerDelay -= dt;
        else if (p.cheer > 0) p.cheer -= dt;
        const t = time + p.off;
        if (p.cheer > 0 && p.cheerDelay <= 0) f = p.N + Math.floor((((t * 6) % Math.PI) / Math.PI) * p.M) % p.M;
        else f = Math.floor((((t * 3) % TAU) / TAU) * p.N) % p.N;
        // parados: olham para a bola
        if (ball) { const d = ball.x - p.x; if (Math.abs(d) > 0.6) p.facing = Math.sign(d); }
      }
      if (f !== p.quadro) { // troca o quadro mostrado (só muda a parte da folha usada; nada é redesenhado)
        p.quadro = f;
        p.tex.offset.set((f % p.cols) / p.cols, 1 - (Math.floor(f / p.cols) + 1) / p.rows);
      }
      p.mesh.position.set(p.x, 0, p.z);
      p.mesh.quaternion.copy(cam.quaternion);
      const side = rig.screenSide(p.facing, 0);
      p.face = side || p.face || p.facing;
      const hk = heightScale(p.char) * 0.95;
      p.mesh.scale.set(p.face * hk, hk, hk);
      p.shadow.position.set(p.x, 0.015, p.z);
    }
  }
}
