// 5.0: público no fundo da quadra durante a partida (lado do mar, z < 0): alguns personagens do jogo
// andando de um lado para o outro e outros parados assistindo, que vibram (pulam com os braços para cima)
// a cada ponto. Desenhados como os atletas (mesmo estilo artístico), fora da quadra.
// Números em src/data/partida5.js → publico (editor da Partida → aba Hitbox e regras → Público no fundo):
//   ligado      false = sem público
//   andando     quantos passam andando (0–12)
//   assistindo  quantos ficam parados assistindo (0–16)
//   vibrar      segundos vibrando depois de cada ponto
//   distancia   a quantos m do centro da quadra (para o lado do mar) fica a fila de quem assiste
//   largura     largura (m) da fila de quem assiste
//   velocidade  velocidade de quem anda (m/s, cada um sorteia entre 75% e 125%)
import * as THREE from 'three';
import { CHARACTERS } from '../art/characters.js';
import { drawAthlete, isPen } from '../art/draw.js';
import { poseFor } from '../art/poses.js';
import { heightScale, V5 } from '../v5.js';
import { settings } from '../ui/settings.js';

const DEF = { ligado: true, andando: 6, assistindo: 8, vibrar: 2.5, distancia: 7.6, largura: 18, velocidade: 1.2 };
const CANVAS = 128; // menor que o dos atletas: o público fica longe
const REDRAW = 1 / 20; // redesenha cada pessoa 20 vezes por segundo
const WALK_X = 26; // quem anda some neste x e volta do outro lado
const num = (v, d, lo, hi) => { v = v === undefined || v === null || v === '' || !isFinite(+v) ? d : +v; return Math.max(lo, Math.min(hi, v)); };

export function publicoCfg() {
  const c = { ...DEF, ...(V5.publico || {}) };
  return {
    ligado: c.ligado !== false,
    andando: Math.round(num(c.andando, DEF.andando, 0, 12)),
    assistindo: Math.round(num(c.assistindo, DEF.assistindo, 0, 16)),
    vibrar: num(c.vibrar, DEF.vibrar, 0, 10),
    distancia: num(c.distancia, DEF.distancia, 5.5, 13),
    largura: num(c.largura, DEF.largura, 4, 40),
    velocidade: num(c.velocidade, DEF.velocidade, 0.3, 4),
  };
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Torcida {
  // root: grupo do Renderer (o público é desenhado nítido, como os atletas); spr: tamanho do desenho do estilo
  constructor(root, match, spr, shadowTex) {
    this.root = root; this.match = match; this.spr = spr; this.shadowTex = shadowTex;
    this.people = [];
    this.key = '';
    this.t = 0;
  }

  build(cfg) {
    for (const p of this.people) { this.root.remove(p.mesh, p.shadow); p.tex.dispose(); p.mesh.geometry.dispose(); p.mesh.material.dispose(); p.shadow.geometry.dispose(); p.shadow.material.dispose(); }
    this.people = [];
    this.key = JSON.stringify(cfg) + settings.art;
    if (!cfg.ligado) return;
    // personagens do jogo que não estão na quadra (se faltar, repete)
    const inCourt = new Set(this.match.players.map(pl => pl.char && pl.char.id));
    const all = Object.values(CHARACTERS).filter(c => c && c.skin && c.id);
    let pool = shuffle(all.filter(c => !inCourt.has(c.id)));
    if (!pool.length) pool = shuffle(all.slice());
    if (!pool.length) return;
    const total = cfg.assistindo + cfg.andando;
    const pen = isPen(), brush = settings.art === 'pincel', spr = this.spr;
    for (let i = 0; i < total; i++) {
      const char = pool[i % pool.length];
      const walker = i >= cfg.assistindo;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = CANVAS;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const geo = new THREE.PlaneGeometry(spr.size, spr.size);
      geo.translate(0, spr.size / 2 - spr.size * spr.feet / 256, 0);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: pen ? 0.12 : 0.35, side: THREE.DoubleSide }));
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ map: this.shadowTex, color: pen ? '#1d3fa0' : brush ? '#3a2a40' : '#ffffff', transparent: true, opacity: pen ? 0.5 : brush ? 0.6 : 0.9, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      this.root.add(mesh, shadow);
      // pessoa "falsa" com o que poseFor precisa
      const pl = { idx: i, team: i % 2, char, state: 'ground', speed: 0, vx: 0, facing: 1, runPhase: Math.random() * 6, mood: null, swing: null, telegraph: null, landT: 0, pushT: 0 };
      const p = { pl, walker, mesh, shadow, ctx, tex, face: 1, redraw: Math.random() * REDRAW, cheer: 0, cheerDelay: 0 };
      if (walker) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        p.dir = dir;
        p.speed = cfg.velocidade * (0.75 + Math.random() * 0.5);
        p.x = -WALK_X + Math.random() * WALK_X * 2;
        p.z = -(cfg.distancia + 1.8 + Math.random() * 2.6);
      } else {
        const k = cfg.assistindo > 1 ? (i - (cfg.assistindo - 1) / 2) / (cfg.assistindo - 1) : 0;
        p.x = k * cfg.largura + (Math.random() - 0.5) * 0.8;
        p.z = -(cfg.distancia + Math.random() * 0.9);
      }
      this.people.push(p);
    }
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
    const ball = this.match.ball && this.match.ball.pos;
    for (const p of this.people) {
      const pl = p.pl;
      if (p.walker) {
        p.x += p.dir * p.speed * dt;
        if (p.x > WALK_X) p.x = -WALK_X; else if (p.x < -WALK_X) p.x = WALK_X;
        pl.speed = p.speed * 1.4; // poseFor só anda acima de 0,6
        pl.vx = p.dir * p.speed; pl.facing = p.dir;
        pl.runPhase += dt * p.speed * 4.2;
      } else {
        if (p.cheerDelay > 0) p.cheerDelay -= dt;
        else if (p.cheer > 0) p.cheer -= dt;
        pl.mood = p.cheer > 0 && p.cheerDelay <= 0 ? 'happy' : null;
        // parados: olham para a bola
        if (ball) { const d = ball.x - p.x; if (Math.abs(d) > 0.6) pl.facing = Math.sign(d); }
      }
      p.redraw -= dt;
      if (p.redraw <= 0) {
        p.redraw += REDRAW;
        if (p.redraw < 0) p.redraw = REDRAW;
        drawAthlete(p.ctx, pl.char, poseFor(pl, time), time);
        p.tex.needsUpdate = true;
      }
      p.mesh.position.set(p.x, 0, p.z);
      p.mesh.quaternion.copy(cam.quaternion);
      const side = rig.screenSide(pl.facing, 0);
      p.face = side || p.face || pl.facing;
      const hk = heightScale(pl.char) * 0.95;
      p.mesh.scale.set(p.face * hk, hk, hk);
      p.shadow.position.set(p.x, 0.015, p.z);
    }
  }
}
