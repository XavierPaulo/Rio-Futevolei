import * as THREE from 'three';
import { heightScale, V5 } from './v5.js';
import { PLAYER_COLORS as PCOL } from './ui/portraits.js';
import { BALL_R, P, COURT } from './config.js';
import { TILT, tiltBall, tiltAimAt, tiltSpecial, tiltStretchCfg } from './tilt.js';
import { drawAthlete, drawBallArt, isPen } from './art/draw.js';
import { poseFor } from './art/poses.js';
import { settings } from './ui/settings.js';
import { CameraRig } from './engine/camera.js';
import { MOVES, pickMove, subareasFor, aimCell } from './moves.js';

// tamanho do plano do personagem (m) e onde ficam os pés no desenho (px do fundo)
const SPRITE = { cartoon: { size: 2.5, feet: 10 }, caneta: { size: 3.05, feet: 8 }, pincel: { size: 3.05, feet: 8 }, colagem: { size: 3.05, feet: 8 } };
const CANVAS = 256;
const BALL_VIS = 0.46; // bola desenhada maior que a real, para leitura
export const PLAYER_COLORS = { 1: '#ff4d6d', 2: '#3d8bff' };

function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Renderer {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.rig = new CameraRig(camera); // ângulo (lateral / por trás) e movimento da câmera
    this.root = new THREE.Group();
    scene.add(this.root);
    this.shake = 0;
    this.fx = [];
    this.trail = [];
    this.shadowTex = tex(64, 64, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(60,30,20,0.55)'); gr.addColorStop(0.6, 'rgba(60,30,20,0.35)'); gr.addColorStop(1, 'rgba(60,30,20,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    this.burstTex = tex(128, 128, (g, w) => {
      g.translate(w / 2, w / 2);
      g.fillStyle = '#ffffff';
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? w * 0.18 : w * 0.48;
        const a = (i / 16) * Math.PI * 2;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath(); g.fill();
    });
    this.glowTex = tex(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    // marcador sobre a cabeça: triângulo (solo) ou triângulo com o número do jogador
    this.markerTex = {};
    for (const label of ['', '1', '2', '3', '4']) {
      this.markerTex[label] = tex(64, 64, (g) => {
        g.beginPath(); g.moveTo(6, 8); g.lineTo(58, 8); g.lineTo(32, 58); g.closePath();
        g.fillStyle = '#ffffff'; g.fill();
        g.lineWidth = 6; g.strokeStyle = '#221433'; g.stroke();
        if (label) {
          g.fillStyle = '#221433'; g.font = '900 26px Nunito, Arial, sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 32, 25);
        }
      });
    }
  }

  flatDisc(radius, map, color = '#ffffff', opacity = 1) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    this.root.add(m);
    return m;
  }

  ring(inner, outer, color, opacity) {
    const m = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    this.root.add(m);
    return m;
  }

  // (Re)cria os objetos da partida. Chamado também quando muda o estilo artístico.
  bind(match) {
    this.match = match;
    this.root.clear();
    this.fx = [];
    this.style = settings.art;
    const spr = SPRITE[this.style] || SPRITE.cartoon;
    if (this.ballTex) this.ballTex.dispose();
    this.ballTex = tex(128, 128, g => drawBallArt(g));
    const pen = isPen();
    this.views = match.players.map(pl => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = CANVAS;
      const ctx = canvas.getContext('2d');
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace;
      const geo = new THREE.PlaneGeometry(spr.size, spr.size);
      geo.translate(0, spr.size / 2 - spr.size * spr.feet / CANVAS, 0);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: pen ? 0.12 : 0.35, side: THREE.DoubleSide }));
      this.root.add(mesh);
      const brush = this.style === 'pincel';
      const shadow = this.flatDisc(0.6, this.shadowTex, pen ? '#1d3fa0' : brush ? '#3a2a40' : '#ffffff', pen ? 0.55 : brush ? 0.7 : 1);
      const teamRing = this.ring(0.5, 0.6, pl.char.color, 0.0);
      const setRing = this.ring(0.62, 0.8, '#ffd21a', 0.0); // 5.0: brilho da levantada perfeita
      const recvRing = this.ring(0.82, 1.08, '#ffffff', 0.0); // 5.0: quem vai receber (dois jogadores no mesmo time)
      // hitbox: cilindro translúcido na área de contato, só enquanto o golpe está ativo
      const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 36, 1, true), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
      const hitEdge = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 4, 48), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.9 }));
      hitEdge.rotation.x = Math.PI / 2;
      hitbox.add(hitEdge);
      const hitTop = hitEdge.clone(); hitTop.position.y = 0.5; hitbox.add(hitTop);
      hitEdge.position.y = -0.5;
      hitbox.renderOrder = 9;
      hitbox.visible = false;
      this.root.add(hitbox);
      // 5.0: hitbox em 3 partes (inferior, tronco, superior), cada uma com a cor do editor da partida
      const zones = [0, 1, 2].map(() => {
        const z = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 36, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false }));
        const e = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 4, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
        e.rotation.x = Math.PI / 2; e.position.y = 0.5; z.add(e);
        z.renderOrder = 9; z.visible = false;
        this.root.add(z);
        return z;
      });
      return { pl, canvas, ctx, tex: t, mesh, shadow, teamRing, setRing, recvRing, hitbox, zones };
    });
    this.ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ballTex, transparent: true }));
    this.ball.scale.set(BALL_VIS, BALL_VIS, 1);
    this.root.add(this.ball);
    this.ballShadow = this.flatDisc(0.3, this.shadowTex);
    // Destino da bola: desenhado por cima de tudo, meio transparente (aparece através dos atletas).
    this.landRing = this.ring(0.26, 0.38, '#ffffff', 0.6);
    this.landDot = this.flatDisc(0.1, null, '#ffffff', 0.6);
    for (const mk of [this.landRing, this.landDot]) {
      mk.material.depthTest = false;
      mk.renderOrder = 8;
    }
    // 5.0: Banana Shot — 3 alvos iguais (o de verdade é um deles); os 2 falsos ficam a bananaAlvos.min–max m
    // do verdadeiro, em linha reta, cada um com a sua trajetória
    this.bananaMarks = [0, 1, 2].map(() => {
      const ring = this.ring(0.26, 0.38, '#ffffff', 0.6), dot = this.flatDisc(0.1, null, '#ffffff', 0.6);
      for (const mk of [ring, dot]) { mk.material.depthTest = false; mk.renderOrder = 8; mk.visible = false; }
      return { ring, dot };
    });
    this.bananaFor = null; this.bananaPts = null;
    this.arcs = [];
    // um marcador + anel de alcance por jogador humano (até 2)
    // 2.0: mira — as 9 subáreas do golpe no chão enquanto o jogador segura o botão
    // (todas transparentes, a escolhida pelo direcional sólida)
    this.aimMarks = [0, 1, 2, 3].map(() => Array.from({ length: 9 }, () => {
      const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.15, depthWrite: false }));
      const edge = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
      for (const mk of [fill, edge]) { mk.rotation.x = -Math.PI / 2; mk.renderOrder = 4; mk.visible = false; this.root.add(mk); }
      return { fill, edge };
    }));
    this.pilots = [0, 1, 2, 3].map(() => {
      const ring = this.ring(P.reach - 0.08, P.reach, '#ffffff', 0.35);
      const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.markerTex[''], transparent: true, depthTest: false }));
      marker.scale.set(0.46, 0.46, 1);
      marker.renderOrder = 10;
      this.root.add(marker);
      return { ring, marker };
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.dropLine = new THREE.Line(lineGeo, new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.55 }));
    this.root.add(this.dropLine);
    this.trail = [];
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.shadowTex, color: '#ffffff', transparent: true, depthWrite: false }));
      s.visible = false;
      this.root.add(s);
      this.trail.push(s);
    }
    this.trailHist = [];
    this.buildTilt();
  }

  // ---------- Modo Tilt: pausa para mirar ----------
  // Tela escura (70%) com destaque só para atletas, bola, rede e linhas da quadra (brilhando),
  // a seta (vermelha e comprida no □, azul e achatada no ○) e a área para onde a bola vai.
  buildTilt() {
    const top = (o, order) => { o.renderOrder = order; o.material.depthTest = false; o.material.depthWrite = false; o.visible = false; this.root.add(o); return o; };
    this.tiltDark = top(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#05030c', transparent: true, opacity: 0.7 })), 900);
    // linhas da quadra brilhando
    const glow = new THREE.MeshBasicMaterial({ color: '#fff6b0', transparent: true, opacity: 0.95 });
    const H = COURT.halfLen, Wd = COURT.halfWid, lw = 0.12;
    this.tiltGlow = [[H * 2 + lw, lw, 0, -Wd], [H * 2 + lw, lw, 0, Wd], [lw, Wd * 2, -H, 0], [lw, Wd * 2, H, 0]].map(([w, d, x, z]) => {
      const m = top(new THREE.Mesh(new THREE.PlaneGeometry(w, d), glow.clone()), 901);
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z);
      return m;
    });
    // rede brilhando: malha clara, fita e postes
    const netTex = tex(512, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,246,176,0.75)'; g.lineWidth = 1.5;
      for (let x = 0; x <= w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y <= h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 7);
    });
    const net = top(new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.0), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide })), 902);
    net.rotation.y = Math.PI / 2; net.position.set(0, COURT.netH - 0.5, 0);
    const posts = [-5.3, 5.3].map(z => { const p = top(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, COURT.netH + 0.4, 8), glow.clone()), 902); p.position.set(0, (COURT.netH + 0.4) / 2, z); return p; });
    this.tiltGlow.push(net, ...posts);
    // seta (no chão): refeita a cada pausa com o comprimento e a largura da bola
    this.tiltArrow = top(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92 })), 1003);
    this.tiltArrowFor = null;
    // área da mira (sem subáreas)
    this.tiltArea = top(new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28 })), 1002);
    this.tiltArea.rotation.x = -Math.PI / 2;
    this.tiltRing = top(new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 })), 1002);
    this.tiltRing.rotation.x = -Math.PI / 2;
    this.tiltOn = false;
    this.setaGuides = new Map(); // 5.0 Modo Seta Presente: a seta sempre à vista de cada atleta pilotado
  }
  // 5.0: a câmera treme enquanto o botão está segurado, desde o começo da seta e mais forte quanto mais
  // estica (até tremorMax em setaFim); soltou o botão ou acabou a pausa: some suave em tremorSome s
  tiltShake(m, dt) {
    const tp = m.tilt && m.tiltPause, c = tiltStretchCfg();
    const ts = this.tShake || (this.tShake = { v: 0, from: 0, t: 0, fading: false });
    const target = tp && tp.held == null ? c.tremor * m.tiltStretchNow(tp).p : 0;
    if (target >= ts.v) { ts.v = target; ts.fading = false; return ts.v; }
    // abaixo do que estava (soltou, acabou a pausa, virou especial e a seta voltou a 70%): some aos poucos
    if (!ts.fading) { ts.fading = true; ts.from = ts.v; ts.t = 0; }
    ts.t += dt;
    const u = Math.min(1, ts.t / c.some);
    ts.v = Math.max(target, ts.from * 0.5 * (1 + Math.cos(Math.PI * u))); // suave no começo e no fim
    if (u >= 1) ts.fading = false;
    return ts.v;
  }
  updateTilt(m) {
    const tp = m.tilt && m.tiltPause;
    const on = !!tp;
    if (on !== this.tiltOn) {
      this.tiltOn = on;
      this.tiltDark.visible = on;
      this.tiltGlow.forEach(o => { o.visible = on; });
      // atletas, bola e hitbox por cima da tela escura
      for (const v of this.views) for (const o of [v.mesh, v.hitbox, ...v.zones]) { o.material.depthTest = !on; o.renderOrder = on ? 1001 : (o === v.mesh ? 0 : 9); }
      this.ball.material.depthTest = !on; this.ball.renderOrder = on ? 1004 : 0;
    }
    this.tiltArrow.visible = this.tiltArea.visible = this.tiltRing.visible = on && !tp.hidden; // 5.0 Seta Oculta: só depois de apontar
    if (!on) return;
    // tela escura colada na frente da câmera, cobrindo tudo
    const cam = this.camera, near = 0.5;
    const h = 2 * near * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 1.1;
    this.tiltDark.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new THREE.Vector3()), near);
    this.tiltDark.quaternion.copy(cam.quaternion);
    this.tiltDark.scale.set(h * cam.aspect, h, 1);
    // seta saindo do atleta na direção escolhida e a área no fim dela
    const pl = tp.pl;
    // 5.0: a mesma distância e área que o golpe vai usar (com o efeito da parte da hitbox), sem surpresas
    const ab = m.tiltAimBase({ special: tp.special, id: tp.mv.id, slot: tp.slot, key: tp.key, air: tp.air, zone: tp.mv.zone || null });
    let dist = ab ? ab.dist : Math.max(1, (tp.mv.aim && tp.mv.aim.dist) || 6), radius = ab ? ab.radius : 1;
    // 5.0: a seta estica com o tempo da pausa (70% → 140%) e a área cresce junto (80% → 130%)
    const st = m.tiltStretchNow(tp);
    dist *= st.len; radius = Math.max(0.1, radius * st.area);
    const a = tiltAimAt(pl, dist, radius, tp.angle), col = TILT.color[tp.special ? 'S' : tp.key];
    const arrow = this.tiltArrow;
    const shapeKey = `${tp.special ? 'S' : tp.key}|${dist.toFixed(3)}|${radius.toFixed(3)}`;
    if (this.tiltArrowFor !== tp || this.tiltArrowKey !== shapeKey) {
      // seta com o comprimento da bola (□ fina e comprida, ○ larga e curta, especial dourada), refeita enquanto estica
      this.tiltArrowFor = tp; this.tiltArrowKey = shapeKey;
      const len = Math.max(0.8, dist - radius * 0.5), sw = TILT.arrowW[tp.special ? 'S' : tp.key];
      const hl = Math.min(0.9, len * 0.4), hw = sw * 2.2 + 0.3;
      const s = new THREE.Shape();
      s.moveTo(0, -sw / 2); s.lineTo(len - hl, -sw / 2); s.lineTo(len - hl, -hw / 2); s.lineTo(len, 0);
      s.lineTo(len - hl, hw / 2); s.lineTo(len - hl, sw / 2); s.lineTo(0, sw / 2); s.closePath();
      const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
      arrow.geometry.dispose(); arrow.geometry = g;
      arrow.material.color.set(col);
    }
    arrow.position.set(pl.x, 0.06, pl.z);
    arrow.rotation.set(0, -tp.angle, 0);
    for (const o of [this.tiltArea, this.tiltRing]) { o.position.set(a.x, 0.05, a.z); o.scale.set(a.r, a.r, 1); }
    this.tiltArea.material.color.set(col); this.tiltRing.material.color.set(col);
  }

  // 5.0 Modo Seta Presente: a seta fica sempre à vista na direção do analógico, com a transparência do editor
  // (partida5 controle.mira.setaOpacidade); segurando o botão fica opaca e, ao soltar, volta suave (setaTransicao s).
  // Na pausa da mira, a seta da mira (opaca) toma o lugar dela.
  updateSeta(m, piloted, dt) {
    const show = m.seta === 'presente' && m.state !== 'intro';
    const live = new Set();
    if (show) {
      const c = (V5.controle || {}).mira || {};
      const base = Math.max(0, Math.min(1, c.setaOpacidade == null || c.setaOpacidade === '' ? 0.15 : +c.setaOpacidade));
      const fade = Math.max(0.01, +c.setaTransicao || 0.4);
      for (const { pl } of piloted) {
        live.add(pl);
        let gd = this.setaGuides.get(pl);
        if (!gd) {
          const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: base, depthTest: false, depthWrite: false }));
          mesh.renderOrder = 8; this.root.add(mesh);
          gd = { mesh, a: base, key: null }; this.setaGuides.set(pl, gd);
        }
        const paused = m.tiltPause && m.tiltPause.pl === pl;
        const key = paused ? (m.tiltPause.special ? 'S' : m.tiltPause.key) : pl.hold && pl.hold[0] === 'S' ? 'S' : pl.hold === 'B' ? 'B' : 'A';
        const target = paused || pl.hold ? 1 : base;
        // sobe na hora ao apertar; desce até a transparência em setaTransicao s, suave no começo e no fim
        if (target >= gd.a) { gd.a = target; gd.fade = null; }
        else {
          if (!gd.fade) gd.fade = { from: gd.a, t: 0 };
          gd.fade.t += dt;
          const u = Math.min(1, gd.fade.t / fade);
          gd.a = target + (gd.fade.from - target) * 0.5 * (1 + Math.cos(Math.PI * u));
          if (u >= 1) gd.fade = null;
        }
        if (gd.key !== key) {
          gd.key = key;
          const len = Math.max(0.8, (tiltBall(key === 'S' ? 'A' : key, false).dist || 4) * tiltStretchCfg().ini), sw = TILT.arrowW[key];
          const hl = Math.min(0.9, len * 0.4), hw = sw * 2.2 + 0.3;
          const sh = new THREE.Shape();
          sh.moveTo(0, -sw / 2); sh.lineTo(len - hl, -sw / 2); sh.lineTo(len - hl, -hw / 2); sh.lineTo(len, 0);
          sh.lineTo(len - hl, hw / 2); sh.lineTo(len - hl, sw / 2); sh.lineTo(0, sw / 2); sh.closePath();
          const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
          gd.mesh.geometry.dispose(); gd.mesh.geometry = g;
          gd.mesh.material.color.set(TILT.color[key]);
        }
        gd.mesh.visible = !paused; // na pausa, a seta da mira (opaca)
        gd.mesh.material.opacity = gd.a;
        gd.mesh.position.set(pl.x, 0.055, pl.z);
        gd.mesh.rotation.set(0, -m.setaAngOf(pl), 0);
      }
    }
    for (const [pl, gd] of this.setaGuides) if (!live.has(pl)) gd.mesh.visible = false;
  }

  burst(pos, color, size, life = 0.25) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.burstTex, color, transparent: true, depthWrite: false }));
    s.position.set(pos.x, pos.y, pos.z);
    s.material.rotation = Math.random() * Math.PI;
    this.root.add(s);
    this.fx.push({ s, t: 0, life, size });
  }

  // Arco que a bola vai percorrer, mostrado por um instante logo após o chute.
  showArc(color) {
    const ball = this.match.ball, path = ball.path;
    if (!path || path.length < 4) return;
    // 5.0: Banana Shot — um arco para cada um dos 3 alvos (o do alvo verdadeiro é o caminho real da bola)
    if (ball.banana) {
      if (this.bananaFor !== path) { this.bananaFor = path; this.bananaPts = bananaTargets(path, ball.landing()); }
      for (const t of this.bananaPts) this.arcFrom(t.path, color);
      return;
    }
    this.arcFrom(path, color);
  }

  arcFrom(path, color) {
    if (!path || path.length < 4) return;
    // só pontos válidos e distintos (a curva quebra com ponto repetido ou inválido)
    const pts = [];
    const add = s => {
      if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || !Number.isFinite(s.z)) return;
      const v = new THREE.Vector3(s.x, s.y, s.z);
      if (!pts.length || pts[pts.length - 1].distanceToSquared(v) > 1e-6) pts.push(v);
    };
    for (let i = 0; i < path.length; i += 2) add(path[i]);
    add(path[path.length - 1]);
    if (pts.length < 4) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, Math.min(160, pts.length * 3), 0.035, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 7;
    this.root.add(mesh);
    this.arcs.push({ mesh, t: 0, life: 0.9 });
  }

  // Nota da ação: o atleta pisca com a cor da nota (Ótimo dourado, Bom branco, Ruim laranja, Pior vermelho).
  gradeFlash(pl, grade) {
    const look = {
      otimo: { color: '#ffd21a', size: 3.4, blinks: 3, burst: true },
      bom: { color: '#ffffff', size: 2.2, blinks: 1 },
      ruim: { color: '#ff8a1f', size: 2.8, blinks: 2 },
      pior: { color: '#ff2d4d', size: 3.2, blinks: 3 },
    }[grade];
    if (!look) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: look.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.renderOrder = 6;
    this.root.add(s);
    this.fx.push({ s, t: 0, life: 0.18 * look.blinks + 0.12, size: look.size, follow: pl, blinks: look.blinks });
    if (look.burst) this.burst({ x: pl.x, y: pl.y + 1.3, z: pl.z }, look.color, 2.6, 0.4);
    if (grade === 'pior') this.shake = Math.max(this.shake, 0.12);
  }

  onEvent(e) {
    const b = this.match.ball.pos;
    if (e.type === 'grade') {
      if (settings.assists) this.gradeFlash(e.player, e.grade);
    } else if (e.type === 'hit') {
      if (settings.assists) this.showArc(e.move.special ? e.player.char.color : '#ffffff');
      const power = Math.min(1, (e.speed || 8) / 22);
      this.burst(b, '#ffffff', 0.6 + power * 0.9);
      if (power > 0.7) this.shake = Math.max(this.shake, 0.08);
    } else if (e.type === 'special') {
      this.burst(b, e.player.char.color, 3.2, 0.5);
      this.burst(b, '#ffffff', 1.8, 0.35);
      this.shake = 0.35;
    } else if (e.type === 'land') {
      this.burst({ x: e.x, y: 0.1, z: e.z }, '#f3d9a4', 1.1, 0.35);
    } else if (e.type === 'charge') {
      this.burst(e.player, e.player.char.color, 2.2, 0.3);
    }
  }

  // Mira (2.0): enquanto o jogador segura o botão do golpe, mostra as 9 subáreas do golpe que
  // vai sair; o direcional acende a subárea escolhida (as outras ficam transparentes).
  updateAimMarks(m, piloted) {
    // Modo Tilt: sem subáreas (a mira é a seta da pausa)
    if (m.tilt) { this.aimMarks.forEach(ms => ms.forEach(k => { k.fill.visible = k.edge.visible = false; })); return; }
    this.aimMarks.forEach((marks, i) => {
      const entry = piloted[i];
      const pl = entry && entry.pl;
      let mv = null;
      if (pl && pl.hold && (m.state === 'rally' || m.state === 'serve')) {
        const serving = m.state === 'serve' && pl === m.server;
        mv = serving ? MOVES[pl.hold === 'A' ? 'saqueForte' : 'saqueColocado'] : MOVES[pickMove(pl.hold, pl.state === 'air', Math.min(m.touchNoFor(pl), 3))];
      }
      const aim = mv && mv.aim;
      if (!aim) { marks.forEach(k => { k.fill.visible = k.edge.visible = false; }); return; }
      const port = m.portOf(entry.n);
      const cell = aim.noAim ? { f: 0, l: 0 } : aimCell(m.aimFrom({ x: port.x, z: port.z }, pl));
      const color = m.mode === 'solo' ? pl.char.color : PLAYER_COLORS[entry.n];
      const mate = m.partnerOf(pl); // 3.0: passes vão em direção ao parceiro
      subareasFor(aim, pl.x, pl.z, pl.side, mate && mate !== pl ? mate : null).forEach((sa, k) => {
        const mk = marks[k];
        const on = sa.f === cell.f && sa.l === cell.l;
        const show = !aim.noAim || on;
        mk.fill.visible = mk.edge.visible = show;
        if (!show) return;
        for (const o of [mk.fill, mk.edge]) {
          o.position.set(sa.x, on ? 0.035 : 0.03, sa.z);
          o.scale.set(sa.rx, sa.rz, 1); // plano deitado: escala x = profundidade, y = lateral
          o.material.color.set(color);
        }
        mk.fill.material.opacity = on ? 0.62 : 0.12;
        mk.edge.material.opacity = on ? 0.95 : 0.45;
        mk.fill.renderOrder = mk.edge.renderOrder = on ? 6 : 4;
      });
    });
  }

  update(dt, time) {
    const m = this.match;
    const cam = this.camera;

    // estilo trocado nas configurações: recria os desenhos
    if (this.style !== settings.art) this.bind(m);

    // câmera: ângulo escolhido (a "por trás" fica atrás da dupla 1 e troca de lado com ela),
    // fixa ou acompanhando a bola de leve, com tremida nos golpes fortes
    this.shake = Math.max(0, this.shake - dt * 1.2);
    const rig = this.rig;
    const tShake = this.tiltShake(m, dt); // 5.0: tremor da seta esticando
    rig.update(dt, {
      id: settings.view,
      homeSide: m.teams[0].side,
      ball: m.ball.pos,
      follow: settings.camera === 'follow' && m.state !== 'intro',
      shake: Math.max(this.shake, tShake),
    });

    const piloted = m.state !== 'intro' ? m.piloted() : [];
    // 5.0: time com dois ou mais jogadores humanos — quem vai receber a bola (anel pulsando)
    const recv = [0, 1].map(ti => (m.state === 'rally' && m.receiverOf && m.teamPilots(ti).length > 1 ? m.receiverOf(ti) : null));
    for (const v of this.views) {
      const pl = v.pl;
      drawAthlete(v.ctx, pl.char, poseFor(pl, time), time);
      // hitbox do golpe (só no tempo ativo de colisão)
      const hb = settings.hitbox || m.tilt ? m.activeHitbox(pl) : null; // no Tilt a hitbox sempre aparece
      v.hitbox.visible = !!hb && !hb.zones;
      v.zones.forEach((z, i) => {
        const zb = hb && hb.zones && hb.zones[i];
        z.visible = !!zb;
        if (!zb) return;
        const h = Math.max(0.05, zb.hi - zb.lo);
        z.scale.set(hb.reach, h, hb.side);
        z.position.set(hb.c.x, pl.y + zb.lo + h / 2, hb.c.z);
        z.material.color.set(zb.cor); z.children[0].material.color.set(zb.cor);
        // 5.0: golpe da CPU — a parte usada forte, as outras quase apagadas
        z.material.opacity = zb.on === undefined ? 0.26 : zb.on ? 0.5 : 0.08;
        z.children[0].material.opacity = zb.on === undefined ? 0.9 : zb.on ? 1 : 0.25;
      });
      if (hb && !hb.zones) {
        const col = hb.special ? '#ffc21a' : '#39ff88'; // 5.0: hitbox inteira do especial em dourado
        v.hitbox.material.color.set(col); v.hitbox.children.forEach(e => e.material.color.set(col));
      }
      if (hb) {
        const h = Math.max(0.1, hb.hi - hb.lo);
        v.hitbox.scale.set(hb.reach, h, hb.side);
        v.hitbox.children.forEach(e => { e.scale.set(1, 1, 1); });
        v.hitbox.position.set(hb.c.x, pl.y + hb.lo + h / 2, hb.c.z);
      }
      v.tex.needsUpdate = true;
      v.mesh.position.set(pl.x, pl.y, pl.z);
      v.mesh.quaternion.copy(cam.quaternion);
      // o desenho é de perfil: vira para o lado da tela onde está a frente do atleta
      // (no carrinho, para onde ele desliza); de frente para a câmera, mantém a última virada
      const dive = pl.state === 'dive';
      const side = rig.screenSide(dive ? pl.vx : pl.facing, dive ? pl.vz : 0);
      v.face = side || v.face || pl.facing;
      // 5.0: altura de cada atleta (editor da partida / Criar Jogador) muda o tamanho do desenho
      const hk = heightScale(pl.char);
      v.mesh.scale.set(v.face * hk, hk, hk);
      v.shadow.position.set(pl.x, 0.015, pl.z);
      const sh = Math.max(0.35, 1 - pl.y * 0.35);
      v.shadow.scale.set(sh * (pl.state === 'down' || pl.state === 'dive' ? 1.8 : 1), sh, 1);
      if (pl.state === 'dive' && Math.random() < 0.5) this.burst({ x: pl.x + pl.facing * 0.5, y: 0.15, z: pl.z }, '#f3d9a4', 0.7, 0.3); // areia levantando
      v.teamRing.position.set(pl.x, 0.02, pl.z);
      v.setRing.position.set(pl.x, 0.025, pl.z);
      v.setRing.material.opacity = pl.setBonus ? 0.55 + 0.35 * Math.sin(performance.now() / 110) : 0;
      // 5.0: quem acabou de tocar (e não pode tocar de novo) fica semitransparente
      const op = m.spent && m.spent(pl) ? Math.max(0.05, Math.min(1, +((V5.aposToque || {}).opacidade ?? 0.5))) : 1;
      if (v.mesh.material.opacity !== op) { v.mesh.material.opacity = op; v.mesh.material.depthWrite = op >= 1; }
      // 5.0: dois ou mais jogadores no mesmo time — anel pulsando nos pés de quem vai receber
      const rcv = recv[pl.team] === pl;
      v.recvRing.position.set(pl.x, 0.028, pl.z);
      if (rcv) {
        const n = m.pilotOf(pl), u = 0.5 + 0.5 * Math.sin(time * 9);
        v.recvRing.material.color.set(n ? PCOL[n] : '#ffffff');
        v.recvRing.material.opacity = 0.55 + 0.4 * u;
        const sc = 1 + 0.18 * u; v.recvRing.scale.set(sc, sc, sc);
      } else v.recvRing.material.opacity = 0;
      // parceiro sem controle de uma dupla humana: anel discreto
      const t = m.teams[pl.team];
      v.teamRing.material.opacity = m.state !== 'intro' && t.human && t.pilot === 'switch' && !m.pilotOf(pl) ? 0.55 : 0;
    }

    // jogadores controlados
    this.pilots.forEach((p, i) => {
      const entry = piloted[i];
      p.marker.visible = !!entry;
      p.ring.visible = !!entry && (m.state === 'rally' || m.state === 'serve');
      if (!entry) return;
      const { pl: ctrl, n } = entry;
      const label = m.mode === 'solo' ? '' : String(n);
      if (p.marker.material.map !== this.markerTex[label]) { p.marker.material.map = this.markerTex[label]; p.marker.material.needsUpdate = true; }
      p.marker.position.set(ctrl.x, ctrl.y + 2.75 + Math.sin(time * 6 + i) * 0.08, ctrl.z);
      p.marker.material.color.set(label ? PLAYER_COLORS[n] : ctrl.char.color);
      const rc = ctrl.reachCenter();
      p.ring.position.set(rc.x, 0.025, rc.z);
      const b = m.ball.pos;
      const inReach = m.ball.live && Math.hypot((b.x - rc.x) / P.reach, (b.z - rc.z) / m.sideReachFor(ctrl)) < 1 && b.y - ctrl.y < 3.2;
      const hold = !!ctrl.hold;
      p.ring.material.color.set(inReach ? '#7CFF6B' : hold ? ctrl.char.color : '#ffffff');
      p.ring.material.opacity = inReach ? 0.9 : hold ? 0.8 : 0.35;
      const pulse = hold ? 1 + Math.sin(time * 18) * 0.05 : 1;
      p.ring.scale.set(pulse, pulse, pulse);
    });

    this.updateAimMarks(m, piloted);
    this.updateTilt(m);
    this.updateSeta(m, piloted, dt);

    // bola
    const ball = m.ball;
    this.ball.position.set(ball.pos.x, ball.pos.y + BALL_R * 0.6, ball.pos.z);
    this.ball.material.rotation = -ball.rot;
    this.ballShadow.position.set(ball.pos.x, 0.018, ball.pos.z);
    const bs = Math.max(0.4, 1 - ball.pos.y * 0.08);
    this.ballShadow.scale.set(bs, bs, 1);
    this.ballShadow.material.opacity = Math.max(0.3, 1 - ball.pos.y * 0.07);

    const land = ball.live && settings.assists ? ball.landing() : null;
    this.landRing.visible = this.landDot.visible = !!land && !ball.banana;
    const banana = !!land && ball.banana;
    if (banana && this.bananaFor !== ball.path) { this.bananaFor = ball.path; this.bananaPts = bananaTargets(ball.path, land); }
    this.bananaMarks.forEach((b, i) => { b.ring.visible = b.dot.visible = banana; });
    if (land) {
      // cor da quadra onde vai cair: vermelho/azul = quadra do jogador 1/2, branco = CPU
      const t = m.teams[m.teamBySide(land.x < 0 ? -1 : 1)];
      const pilots = m.teamPilots(t.id);
      const col = !pilots.length ? '#ffffff' : m.mode === 'versus' ? PLAYER_COLORS[pilots[0]] : '#ff4d6d';
      this.landRing.material.color.set(col);
      this.landDot.material.color.set(col);
      this.landRing.position.set(land.x, 0.03, land.z);
      this.landDot.position.set(land.x, 0.03, land.z);
      const s = 1 + Math.sin(time * 10) * 0.12;
      this.landRing.scale.set(s, s, s);
      if (banana) this.bananaMarks.forEach((b, i) => {
        const p = this.bananaPts[i];
        b.ring.material.color.set(col); b.dot.material.color.set(col);
        b.ring.position.set(p.x, 0.03, p.z); b.dot.position.set(p.x, 0.03, p.z);
        b.ring.scale.set(s, s, s);
      });
    }
    this.dropLine.visible = ball.live && ball.pos.y > 0.6;
    if (this.dropLine.visible) {
      const pa = this.dropLine.geometry.attributes.position;
      pa.setXYZ(0, ball.pos.x, ball.pos.y, ball.pos.z);
      pa.setXYZ(1, ball.pos.x, 0.02, ball.pos.z);
      pa.needsUpdate = true;
      this.dropLine.computeLineDistances();
    }

    // rastro
    const speed = Math.hypot(ball.vel.x, ball.vel.y, ball.vel.z);
    this.trailHist.unshift({ ...ball.pos });
    if (this.trailHist.length > this.trail.length * 2) this.trailHist.length = this.trail.length * 2;
    const showTrail = ball.live && (speed > 11 || ball.special);
    this.trail.forEach((s, i) => {
      const p = this.trailHist[i * 2 + 1];
      s.visible = showTrail && !!p;
      if (!s.visible) return;
      s.position.set(p.x, p.y, p.z);
      const f = 1 - i / this.trail.length;
      const sz = BALL_VIS * (0.5 + f * 0.9) * (ball.special ? 1.7 : 1);
      s.scale.set(sz, sz, 1);
      s.material.color.set(ball.color || '#ffffff');
      s.material.opacity = f * (ball.special ? 0.9 : 0.5);
    });

    // arcos de trajetória (somem rápido)
    this.arcs = this.arcs.filter(a => {
      a.t += dt;
      const u = a.t / a.life;
      if (u >= 1) { this.root.remove(a.mesh); a.mesh.geometry.dispose(); a.mesh.material.dispose(); return false; }
      a.mesh.material.opacity = 0.75 * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4);
      return true;
    });

    // efeitos
    this.fx = this.fx.filter(f => {
      f.t += dt;
      const u = f.t / f.life;
      if (u >= 1) { this.root.remove(f.s); f.s.material.dispose(); return false; }
      if (f.follow) {
        // brilho que acompanha o atleta e pisca "blinks" vezes
        const p = f.follow;
        f.s.position.set(p.x, p.y + 1.1, p.z + 0.05);
        const ph = (f.t / f.life) * f.blinks;
        const blink = Math.sin((ph % 1) * Math.PI);
        f.s.scale.set(f.size, f.size * 1.15, 1);
        f.s.material.opacity = 0.85 * blink;
        return true;
      }
      const sc = f.size * (0.4 + u * 0.8);
      f.s.scale.set(sc, sc, 1);
      f.s.material.opacity = 1 - u;
      return true;
    });
  }
}

// 5.0: Banana Shot — 3 alvos possíveis no chão: o verdadeiro (onde a bola cai) e 2 falsos, cada falso a uma
// distância sorteada entre bananaAlvos.min e bananaAlvos.max (m) do verdadeiro, medida em linha reta (sem área),
// em direções separadas por pelo menos 60° (assim os falsos também não ficam colados um no outro). Cada alvo tem
// a sua trajetória: a dos falsos sai do mesmo ponto, vai sendo levada até o alvo falso e ganha uma curva lateral
// própria; a do verdadeiro é o caminho real da bola. A ordem é embaralhada.
export function bananaTargets(path, land) {
  const cfg = V5.bananaAlvos || {}, lo = Math.max(0, +cfg.min || 0.8), hi = Math.max(lo, +cfg.max || 1.5);
  const a1 = Math.random() * Math.PI * 2, a2 = a1 + (Math.PI / 3) * (1 + Math.random() * 4); // 60° a 300° depois
  const start = path[0] || land, end = path[path.length - 1] || land;
  let ux = end.x - start.x, uz = end.z - start.z;
  const L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
  const curva = +V5.bananaCurva || 1.4;
  const fake = a => {
    const d = lo + Math.random() * (hi - lo), x = land.x + Math.cos(a) * d, z = land.z + Math.sin(a) * d;
    const dx = x - end.x, dz = z - end.z, n = path.length - 1 || 1;
    const bend = (Math.random() < 0.5 ? -1 : 1) * curva * (0.3 + Math.random() * 0.5); // curva lateral própria
    return { x, z, d, path: path.map((p, i) => {
      const u = i / n, b = Math.sin(Math.PI * u) * bend;
      return { x: p.x + dx * u - uz * b, y: p.y, z: p.z + dz * u + ux * b };
    }) };
  };
  return [{ x: land.x, z: land.z, d: 0, real: true, path }, fake(a1), fake(a2)].sort(() => Math.random() - 0.5);
}
