// 5.0: prévia em loop de um especial — o atleta chega, arma o golpe (a hitbox do especial acende), bate e a bola
// sai pela trajetória do especial até a área onde cai. Usada na tela de especiais (entre a escolha dos atletas
// e o VS), na troca de lado ("Troque os especiais") e na pausa técnica. Tudo vem dos mesmos dados da partida:
//   trajetória (dist, apex, launch, bend, model, pace) e alcance da hitbox → src/data/tilt.js (specialDefs)
//   hitbox inteira (hitboxEspecial), nível do botão (niveis: hitbox, área, velocidade) → src/data/partida5.js
//   animação do golpe → src/moves.js · desenho do atleta e da bola → o estilo artístico escolhido
// O que a prévia mostra (ligada / desligada, velocidade, espera) fica em partida5.js → previaEspeciais
// (editor da Partida → Especiais 50% e 100% → Prévia dos especiais).
import { CHARACTERS } from '../art/characters.js';
import { drawAthlete, drawBallArt } from '../art/draw.js';
import { poseFor } from '../art/poses.js';
import { MOVES } from '../moves.js';
import { P, COURT } from '../config.js';
import { TILT, tiltSpecial, tiltBall, hitboxMaster, alturaVar } from '../tilt.js';
import { V5, SLOTS, levelFx, specialBand, heightOf, heightScale, typeOfSpecial } from '../v5.js';
import { solve, pointAt } from '../engine/trajectory.js';
import { settings } from './settings.js';
import { dummy } from './portraits.js';

const SPRITE = { cartoon: { size: 2.5, feet: 10 }, caneta: { size: 3.05, feet: 8 }, pincel: { size: 3.05, feet: 8 }, colagem: { size: 3.05, feet: 8 } }; // igual a src/render.js
const BALL_VIS = 0.46; // bola desenhada maior que a real (igual a src/render.js)
const GOLD = '#ffc21a'; // hitbox do especial (a mesma cor da partida)
const AIR_ANIMS = ['shark', 'bicicleta', 'meia', 'escorpiao']; // golpes que saem do chão
// altura (m) em que a bola encontra o atleta, pela animação (fica dentro da hitbox do especial)
const CONTACT = { kick: 0.55, poke: 0.6, thigh: 0.85, chest: 1.3, shoulder: 1.45, header: 1.9, shark: 2.45, bicicleta: 2.1, meia: 1.7, escorpiao: 1.8, sarrada: 1.0 };
const num = (v, d) => (v == null || v === '' || !isFinite(+v) ? d : +v);
export const previewCfg = () => V5.previaEspeciais || {};
// onde mostrar: 'selecao' (tela de especiais) ou 'pausa' (troca de lado e pausa técnica)
export const previewOn = where => previewCfg()[where] !== false;

const live = new Set();
let raf = 0;
function tick(now) {
  raf = 0;
  for (const p of live) { if (!p.el.isConnected) { live.delete(p); continue; } p.draw(now / 1000); }
  if (live.size) raf = requestAnimationFrame(tick);
}
const wake = p => { live.add(p); if (!raf) raf = requestAnimationFrame(tick); };

const ballCache = {};
function ballImg() {
  const k = settings.art;
  if (!ballCache[k]) { const c = document.createElement('canvas'); c.width = c.height = 96; drawBallArt(c.getContext('2d')); ballCache[k] = c; }
  return ballCache[k];
}
const ease = k => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class SpecialPreview {
  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'sp-prev';
    this.el.innerHTML = '<p class="sp-prev-name"></p><canvas></canvas><p class="sp-prev-leg"><span class="lg-hb"><i></i>Hitbox</span><span class="lg-tr"><i></i>Trajetória</span><span class="lg-ar"><i></i>Onde cai</span></p>';
    this.cv = this.el.querySelector('canvas');
    this.g = this.cv.getContext('2d');
    this.nameEl = this.el.querySelector('.sp-prev-name');
    this.fig = document.createElement('canvas'); this.fig.width = this.fig.height = 256;
    this.list = []; this.i = 0; this.key = ''; this.t0 = null;
  }
  // list: [{ id, slot, char, label }] — com mais de um, cada volta do loop mostra o próximo (label: rótulo do botão)
  set(list) {
    list = (Array.isArray(list) ? list : [list]).filter(x => x && x.id && MOVES[x.id]);
    const key = list.map(x => `${x.id}:${x.slot}:${x.char && x.char.id}`).join('|');
    if (key !== this.key) { this.key = key; this.list = list; this.i = 0; this.t0 = null; this.plan = null; }
    this.el.hidden = !list.length;
    if (list.length) wake(this);
    return this;
  }
  // monta a cena do especial atual: posições, hitbox, trajetória e tempos da volta
  build() {
    const cur = this.list[this.i % this.list.length];
    const id = cur.id, slot = cur.slot || (typeOfSpecial(id) === 'defesa' ? 'd2' : 'a2');
    const ch = cur.char || CHARACTERS[Object.keys(CHARACTERS)[0]];
    const mv = MOVES[id], sp = tiltSpecial(id) || {}, fx = levelFx(slot);
    const defesa = (typeOfSpecial(id) || (mv.defense ? 'defesa' : 'ataque')) === 'defesa';
    const h = heightOf(ch), band = specialBand(h);
    const hb = { lo: band[0] - P.bandPad, hi: band[1] * fx.hitbox + P.bandPad, reach: num(sp.reach, mv.reach || 1.75) * fx.hitbox * hitboxMaster() }; // 5.2: × o master das hitboxes
    const air = AIR_ANIMS.includes(mv.anim);
    const jump = air ? clamp((CONTACT[mv.anim] || 1.6) - 1.5, 0.2, 0.9) : 0;
    const yc = clamp(CONTACT[mv.anim] || 1.2, hb.lo + 0.15, hb.hi - 0.15);
    const x0 = defesa ? -6.2 : -3.4;          // de onde bate: defesa no fundo, ataque perto da rede
    const dist = Math.max(1, num(sp.dist, 6));
    const p0 = { x: x0 + 0.35, y: yc, z: 0 };
    const to = { x: Math.min(COURT.halfLen - 0.3, x0 + dist), z: 0 };
    const tr = { to, model: sp.model || 'balistica', apex: num(sp.apex, 3), launch: num(sp.launch, 0), bend: num(sp.bend, 0), pace: sp.pace || 'normal',
      altRef: num(sp.apex, 3), altVar: alturaVar() }; // 5.2: assinatura de altura
    const sc = solve(tr, p0, 1, { netClear: to.x > 0 ? COURT.netH + 0.25 : null });
    const flight = clamp(sc.T / (sc.rate * (fx.velocidade || 1)), 0.45, 3.2);
    const pts = []; for (let k = 0; k <= 48; k++) pts.push(pointAt(sc, k / 48));
    const radius = (tiltBall(defesa ? 'B' : 'A', false).radius || 1.5) * fx.area;
    // tempos da volta (s): chegada · preparação (hitbox acesa) · golpe + voo · queda · espera
    const T = { run: 0.7, wind: 0.45, flight, land: 0.55, wait: Math.max(0, num(previewCfg().espera, 0.6)) };
    T.hit = T.run + T.wind; T.total = T.hit + flight + T.land + T.wait;
    // bola chegando: do alto do outro lado (ou do parceiro, na defesa) até o ponto de contato
    const inFrom = { x: x0 + (defesa ? 4.5 : 3.2), y: yc + 3.2 };
    const maxY = Math.max(hb.hi, ...pts.map(q => q.y), inFrom.y, COURT.netH) + 0.5;
    const minX = x0 - 2.4, maxX = Math.max(to.x + radius + 0.8, inFrom.x + 0.6, 1.2);
    this.plan = { label: cur.label, id, slot, ch, mv, sp, defesa, h, hb, air, jump, yc, x0, p0, to, sc, pts, radius, T, inFrom, maxY, minX, maxX, fall: !!mv.fall };
    const name = (sp && sp.name) || (mv.name || id).replace('!', '');
    const S = SLOTS[slot];
    const lbl = cur.label || (S && S.label);
    this.nameEl.textContent = `${defesa ? '🛡' : '⚔'} ${name}${lbl ? ' · ' + lbl : ''}`;
    const cfg = previewCfg(); // legenda só do que está ligado
    this.el.querySelector('.lg-hb').hidden = cfg.hitbox === false;
    this.el.querySelector('.lg-tr').hidden = cfg.trajetoria === false;
    this.el.querySelector('.lg-ar').hidden = cfg.areaQueda === false;
  }
  draw(now) {
    if (!this.list.length) return;
    const cv = this.cv, r = cv.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (W < 20 || H < 20) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (!this.plan) this.build();
    if (this.t0 === null) this.t0 = now;
    const spd = clamp(num(previewCfg().velocidade, 1), 0.2, 3);
    let t = (now - this.t0) * spd;
    if (t >= this.plan.T.total) {
      this.t0 = now; t = 0;
      if (this.list.length > 1) { this.i = (this.i + 1) % this.list.length; this.build(); }
    }
    this.paint(t, now, W, H);
  }
  paint(t, now, W, H) {
    const g = this.g, pl = this.plan, cfg = previewCfg(), T = pl.T;
    // escala: o trecho da quadra que importa para este especial (m → px)
    const padB = H * 0.12;
    const s = Math.min(W / (pl.maxX - pl.minX), (H - padB - 6) / pl.maxY);
    const ox = (W - (pl.maxX - pl.minX) * s) / 2 - pl.minX * s, gy = H - padB;
    const X = x => ox + x * s, Y = y => gy - y * s;
    // céu de pôr do sol e areia (o visual Colagem)
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#ffb35c'); sky.addColorStop(0.6, '#ffd89a'); sky.addColorStop(1, '#ffeccb');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(W * 0.86, gy * 0.32, Math.max(8, H * 0.1), 0, 7); g.fill();
    g.fillStyle = '#f2d29a'; g.fillRect(0, gy, W, H - gy);
    g.fillStyle = 'rgba(160, 110, 60, 0.18)';
    for (let i = 0; i < 40; i++) { const px = (i * 97.13) % W, py = gy + 3 + ((i * 53.7) % (H - gy - 4)); g.fillRect(px, py, 2 * (devicePixelRatio || 1), 2 * (devicePixelRatio || 1)); }
    // linhas da quadra (fundo de cada lado) e rede
    g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, s * 0.08);
    g.beginPath(); g.moveTo(X(Math.max(pl.minX, -COURT.halfLen)), gy); g.lineTo(X(Math.min(pl.maxX, COURT.halfLen)), gy); g.stroke();
    for (const ex of [-COURT.halfLen, COURT.halfLen]) if (ex > pl.minX && ex < pl.maxX) { g.beginPath(); g.moveTo(X(ex), gy - 4); g.lineTo(X(ex), gy + 6); g.stroke(); }
    if (pl.minX < 0 && pl.maxX > 0) {
      g.fillStyle = '#5a4632'; g.fillRect(X(0) - Math.max(2, s * 0.06), Y(COURT.netH + 0.15), Math.max(4, s * 0.12), COURT.netH * s + 0.15 * s);
      g.fillStyle = 'rgba(36, 26, 51, 0.28)'; g.fillRect(X(0) - Math.max(3, s * 0.1), Y(COURT.netH), Math.max(6, s * 0.2), s * 1.0);
      g.fillStyle = '#ffffff'; g.fillRect(X(0) - Math.max(3, s * 0.1), Y(COURT.netH), Math.max(6, s * 0.2), Math.max(2, s * 0.08));
    }
    // momento da volta
    const u = t / T.hit;                     // 0..1 até o contato
    const tf = (t - T.hit) / T.flight;       // 0..1 do voo
    const flying = t >= T.hit && tf <= 1, landed = tf > 1;
    // atleta: chega correndo, arma (pula nos golpes aéreos), bate e (nos que caem) vai à areia
    const d = dummy({ facing: 1 });
    let ax = pl.x0, ay = 0;
    if (t < T.run) { const k = t / T.run; ax = pl.x0 - 1.8 * (1 - ease(k)); d.speed = 4; d.runPhase = now * 14; d.vx = 4; }
    else if (t < T.hit) {
      const k = (t - T.run) / T.wind;
      d.telegraph = pl.mv.anim; d.holdT = 0.25 * k; d.hold = 'S';
      if (pl.air) { ay = pl.jump * Math.sin(Math.PI / 2 * k); d.state = 'air'; }
    } else {
      const ts = t - T.hit;
      if (ts < P.swingTotal) {
        d.swing = { anim: pl.mv.anim, t: ts, kind: 'special' };
        if (pl.air) { ay = pl.jump * Math.max(0, 1 - ts / P.swingTotal); d.state = 'air'; }
      } else if (pl.fall) { d.state = 'down'; d.downKind = pl.mv.anim === 'escorpiao' ? 'front' : 'back'; }
      else if (landed) d.mood = 'happy';
    }
    // hitbox do especial (acesa enquanto arma e no golpe)
    const hbOn = cfg.hitbox !== false && t >= T.run && t < T.hit + 0.36;
    if (hbOn) {
      const cx = ax + 0.15, k = t < T.hit ? 1 : 1 - (t - T.hit) / 0.36;
      const inBall = t >= T.hit - 0.12;
      const x1 = X(cx - pl.hb.reach), x2 = X(cx + pl.hb.reach), y1 = Y(ay + pl.hb.hi), y2 = Y(ay + Math.max(0, pl.hb.lo));
      g.save();
      g.globalAlpha = (inBall ? 0.5 : 0.3) * k;
      g.fillStyle = GOLD; roundRect(g, x1, y1, x2 - x1, y2 - y1, Math.min(18, (x2 - x1) / 4)); g.fill();
      g.globalAlpha = 0.95 * k; g.lineWidth = Math.max(2, s * 0.07); g.strokeStyle = GOLD;
      g.setLineDash([Math.max(4, s * 0.25), Math.max(3, s * 0.15)]); g.stroke(); g.setLineDash([]);
      g.restore();
    }
    // trajetória: a linha inteira, clarinha, e o rastro forte por onde a bola já passou
    if (cfg.trajetoria !== false && t >= T.run) {
      g.save(); g.lineCap = 'round';
      g.strokeStyle = 'rgba(36, 26, 51, 0.35)'; g.lineWidth = Math.max(2, s * 0.06); g.setLineDash([Math.max(3, s * 0.2), Math.max(4, s * 0.22)]);
      g.beginPath(); pl.pts.forEach((q, i) => (i ? g.lineTo(X(q.x), Y(q.y)) : g.moveTo(X(q.x), Y(q.y)))); g.stroke();
      g.setLineDash([]);
      if (flying || landed) {
        const n = Math.round(clamp(tf, 0, 1) * 48);
        g.strokeStyle = '#ff3b4f'; g.lineWidth = Math.max(3, s * 0.1);
        g.beginPath(); for (let i = 0; i <= n; i++) { const q = pl.pts[i]; i ? g.lineTo(X(q.x), Y(q.y)) : g.moveTo(X(q.x), Y(q.y)); } g.stroke();
      }
      g.restore();
    }
    // área onde a bola cai (o raio do nível do botão)
    if (cfg.areaQueda !== false && t >= T.run) {
      const k = landed ? Math.min(1, (t - T.hit - T.flight) / 0.25) : 0;
      g.save();
      g.fillStyle = `rgba(61, 139, 255, ${0.18 + 0.25 * k})`; g.strokeStyle = '#3d8bff'; g.lineWidth = Math.max(2, s * 0.06);
      g.beginPath(); g.ellipse(X(pl.to.x), gy, pl.radius * s, Math.max(3, pl.radius * s * 0.22), 0, 0, 7); g.fill(); g.stroke();
      if (landed) { const rr = (0.4 + 1.2 * k) * pl.radius * s; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(X(pl.to.x), gy, rr, rr * 0.25, 0, 0, 7); g.stroke(); }
      g.restore();
    }
    // atleta (mesmo desenho da partida, na mesma escala)
    const spr = SPRITE[settings.art] || SPRITE.cartoon, hk = heightScale(pl.ch), size = spr.size * hk * s;
    drawAthlete(this.fig.getContext('2d'), pl.ch, poseFor(d, now), now);
    g.fillStyle = 'rgba(36, 26, 51, 0.22)'; g.beginPath(); g.ellipse(X(ax), gy + 2, size * 0.16 * Math.max(0.4, 1 - ay * 0.5), Math.max(2, size * 0.035), 0, 0, 7); g.fill();
    g.drawImage(this.fig, X(ax) - size / 2, Y(ay) - size * (1 - spr.feet / 256), size, size);
    // bola: chegando (antes do contato), voando, quicando na área
    let b = null;
    if (t < T.hit) {
      const k = clamp(t / T.hit, 0, 1), a = pl.inFrom, c = pl.p0;
      b = { x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k + 1.4 * Math.sin(Math.PI * k) * (1 - k) };
      if (k < 0.05) b = null;
    } else if (flying) b = pointAt(pl.sc, tf);
    else if (landed) { const k = (t - T.hit - T.flight) / T.land; if (k < 1) b = { x: pl.to.x + 0.6 * k, y: 0.45 * Math.abs(Math.sin(Math.PI * k * 1.6)) * (1 - k) }; }
    if (b) {
      const bs = BALL_VIS * s;
      g.fillStyle = 'rgba(36, 26, 51, 0.18)'; g.beginPath(); g.ellipse(X(b.x), gy + 1, bs * 0.4, bs * 0.1, 0, 0, 7); g.fill();
      g.drawImage(ballImg(), X(b.x) - bs / 2, Y(b.y + BALL_VIS / 2) , bs, bs);
    }
    // vista de cima (canto): a quadra inteira, o caminho da bola (com a curva lateral) e a área onde cai
    if (cfg.trajetoria !== false || cfg.areaQueda !== false) this.paintTop(g, W, H, t, tf, flying, landed);
  }
  paintTop(g, W, H, t, tf, flying, landed) {
    const pl = this.plan, cfg = previewCfg();
    const w = Math.min(W * 0.3, H * 0.9), h = w / 2, x0 = 8, y0 = 8, k = w / (2 * COURT.halfLen);
    const X = x => x0 + (x + COURT.halfLen) * k, Z = z => y0 + h / 2 + z * k;
    g.save();
    g.fillStyle = 'rgba(255, 248, 234, 0.92)'; g.strokeStyle = '#241a33'; g.lineWidth = 2;
    roundRect(g, x0 - 4, y0 - 4, w + 8, h + 8, 8); g.fill(); g.stroke();
    g.fillStyle = '#f2d29a'; g.fillRect(x0, y0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
    g.strokeStyle = '#5a4632'; g.beginPath(); g.moveTo(X(0), y0 - 2); g.lineTo(X(0), y0 + h + 2); g.stroke();
    if (cfg.areaQueda !== false) {
      g.fillStyle = 'rgba(61, 139, 255, 0.3)'; g.strokeStyle = '#3d8bff'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(X(pl.to.x), Z(pl.to.z), Math.max(2, pl.radius * k), 0, 7); g.fill(); g.stroke();
    }
    if (cfg.trajetoria !== false) {
      g.strokeStyle = 'rgba(36, 26, 51, 0.4)'; g.setLineDash([3, 3]); g.lineWidth = 1.5;
      g.beginPath(); pl.pts.forEach((q, i) => (i ? g.lineTo(X(q.x), Z(q.z)) : g.moveTo(X(q.x), Z(q.z)))); g.stroke(); g.setLineDash([]);
      if (flying || landed) {
        const n = Math.round(clamp(tf, 0, 1) * 48);
        g.strokeStyle = '#ff3b4f'; g.lineWidth = 2.5;
        g.beginPath(); for (let i = 0; i <= n; i++) { const q = pl.pts[i]; i ? g.lineTo(X(q.x), Z(q.z)) : g.moveTo(X(q.x), Z(q.z)); } g.stroke();
      }
    }
    g.fillStyle = pl.ch.color || '#ff4d6d'; g.strokeStyle = '#241a33'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(X(pl.x0), Z(0), 4, 0, 7); g.fill(); g.stroke();
    g.restore();
  }
}

function roundRect(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
