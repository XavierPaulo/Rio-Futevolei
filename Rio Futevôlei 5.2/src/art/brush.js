// Estilo "Pincel": render manual com brush pen. Mesmas proporções do estilo
// caneta (75% realista), um pouco mais cartunizado: cabeça ~10% maior e formas
// arredondadas. Cores chapadas em 2 tons (luz e sombra) e contorno de pincel
// preto, mais grosso do lado da sombra. Sem tremido nem hachura: traço limpo.
// A cabeça (cabelos, rosto, chapéus, acessórios) reaproveita o desenho cartoon,
// então todas as opções do criador de atleta funcionam aqui também.
import { drawChibiHead } from './chibi.js';
import { rigDe } from './rig.js'; // 5.0 Personagens: juntas e tamanho das partes (aba Personagens)

const INK = '#1a1622';
const K = 1.6;            // escala das distâncias das poses
// (let: o estilo Colagem desenha o mesmo corpo em versão caricata — drawBrush(..., opts))
let HEAD = 0.43;          // escala da cabeça do cartoon (raio 46 → ~20 px)
let OUTW = 1.3;           // espessura do contorno (metade da versão anterior)
let HANDK = 1, FOOTK = 1, HEADOUT = 0.5, CARIC = null, BODY = 1, MUSC = 0, PEC = null; // PEC: peças trocadas por imagem (editor de artes) // MUSC: atleta sarado (0–1) // BODY: comprimento do tronco, pernas e braços
// 5.0 Personagens: rig do atleta desenhado agora (src/art/rig.js): RG.partes[p] = { altura, largura }, RG.juntas[j] = { x, y }
let RG = rigDe(null);
const PT = p => RG.partes[p];
const SHIFT = { x: 0.45, y: 0.55 }; // contorno mais grosso para baixo/trás (lado da sombra)
const TAU = Math.PI * 2;

const V = (x, y) => ({ x, y });
const from = (p, a, L) => V(p.x + Math.sin(a) * L, p.y + Math.cos(a) * L);
const lerp = (a, b, k) => V(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
// escurece uma cor (#rrggbb ou rgb(r,g,b)) por um fator k
function shade(color, k) {
  let r, g, b;
  if (color[0] === '#') { const n = parseInt(color.slice(1), 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; }
  else [r, g, b] = color.match(/\d+/g).map(Number);
  const f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

function skeleton(q) {
  // 5.0 Personagens: comprimentos dos ossos × altura de cada parte; juntas deslocadas pelo rig
  const J = RG.juntas, lc = PT('coxa').altura, ls = PT('canela').altura;
  // 5.2 Membros: perna maior/menor também mexe no quadril (média das duas pernas)
  const MB = RG.membros || {}, mp = ((MB.pernaF ?? 1) + (MB.pernaB ?? 1)) / 2;
  const drop = RG.pesNoChao ? ((1 - lc) * 42 + (1 - ls) * 40 + (1 - mp) * (42 * lc + 40 * ls)) * BODY : 0; // pés continuam na areia
  const P = V(q.rootX * K + J.quadril.x, -86 * BODY + drop + q.rootY * K + J.quadril.y);
  const tu = V(Math.sin(q.torso), -Math.cos(q.torso));
  const TL = 62 * BODY * PT('tronco').altura;
  const N = V(P.x + tu.x * TL, P.y + tu.y * TL);
  const leg = (dx, L, o) => {
    const hip = V(P.x + dx + o.x, P.y + 4 + o.y);
    const knee = from(hip, L.hip, 42 * BODY * lc);
    const shin = L.hip - L.knee;
    const ank = from(knee, shin, 40 * BODY * ls);
    const ft = 13 * PT('pe').altura;
    const toe = V(ank.x + Math.cos(shin) * ft, ank.y - Math.sin(shin) * ft);
    return { hip, knee, ank, toe };
  };
  // 5.0 Movimentos: o braço desenhado na frente do corpo sai do ombro do lado de trás (e o de trás, do lado da frente),
  // como no corpo de lado; dx/dy = deslocamento do ombro no keyframe (editor de Movimentos)
  const arm = (dx, A, o) => {
    const sh = V(N.x - tu.x * 6 + dx + o.x + (A.dx || 0) * K, N.y - tu.y * 6 + o.y + (A.dy || 0) * K);
    const el = from(sh, A.sh, 30 * BODY * PT('braco').altura);
    const ha = from(el, A.sh + A.el, 28 * BODY * PT('antebraco').altura);
    return { sh, el, ha };
  };
  const ha = q.torso + q.neck;
  const hd = 22 * HEAD / 0.43 * PT('pescoco').altura; // cabeça maior fica mais longe do pescoço
  const H = V(N.x + Math.sin(ha) * hd, N.y - Math.cos(ha) * hd);
  const sk = { P, N, H, headAng: ha + q.bodyRot, legF: leg(5, q.legF, J.quadrilF), legB: leg(-5, q.legB, J.quadrilB), armF: arm(-6, q.armF, J.ombroF), armB: arm(6, q.armB, J.ombroB) };
  if (q.bodyRot) {
    const c = Math.cos(q.bodyRot), s = Math.sin(q.bodyRot);
    const C = V(P.x, P.y - 36 * K);
    const rot = p => { const dx = p.x - C.x, dy = p.y - C.y; p.x = C.x + dx * c - dy * s; p.y = C.y + dx * s + dy * c; };
    [P, N, H].forEach(rot);
    for (const l of [sk.legF, sk.legB]) Object.values(l).forEach(rot);
    for (const a of [sk.armF, sk.armB]) Object.values(a).forEach(rot);
  }
  return sk;
}

// ---------- formas ----------
function capsule(a, b, wa, wb) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const ang = Math.atan2(dy, dx);
  const pts = [V(a.x + nx * wa, a.y + ny * wa), V(b.x + nx * wb, b.y + ny * wb)];
  for (let i = 1; i < 8; i++) { const t = ang + Math.PI / 2 - (i / 8) * Math.PI; pts.push(V(b.x + Math.cos(t) * wb, b.y + Math.sin(t) * wb)); }
  pts.push(V(b.x - nx * wb, b.y - ny * wb), V(a.x - nx * wa, a.y - ny * wa));
  for (let i = 1; i < 8; i++) { const t = ang - Math.PI / 2 - (i / 8) * Math.PI; pts.push(V(a.x + Math.cos(t) * wa, a.y + Math.sin(t) * wa)); }
  return pts;
}
function path(ctx, pts, dx = 0, dy = 0) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x + dx, p.y + dy) : ctx.moveTo(p.x + dx, p.y + dy)));
  ctx.closePath();
}

// Uma peça: contorno de pincel (mais grosso no lado da sombra) + cor chapada + sombra.
// outer = a mesma forma um pouco maior; light = deslocamento da área iluminada.
function part(ctx, outer, inner, color, { light = V(2.6, -2.4), shadow = 0.8 } = {}) {
  path(ctx, outer, SHIFT.x, SHIFT.y); ctx.fillStyle = INK; ctx.fill();
  path(ctx, outer); ctx.fill();
  path(ctx, inner); ctx.fillStyle = shade(color, shadow); ctx.fill();
  ctx.save();
  path(ctx, inner); ctx.clip();
  path(ctx, inner, light.x, light.y); ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

// 5.0 Artes: peça trocada por imagem (src/art/artes.js). A imagem fica em pé ao longo do osso a→b:
// topo = a, base = b, cobrindo também a ponta arredondada (wa antes de a, wb depois de b).
// t = { escala, x, y, giro } do editor de artes; back = membro de trás (um pouco mais escuro).
// 5.2 desempenho: a peça de trás (um pouco mais escura) era desenhada com ctx.filter = 'brightness(0.82)' a cada
// quadro — e na perna/braço "rubber hose" isso valia para cada uma das 32 fatias: centenas de filtros por quadro, o
// que travava placa de vídeo integrada. Agora a versão escura de cada imagem é feita uma vez (o mesmo filtro, numa
// cópia guardada) e desenhada sem filtro: a mesma imagem na tela, sem o custo a cada quadro.
const ESCURAS = new WeakMap();
function escura(ctx, img) {
  if (!('filter' in ctx)) return img; // navegador sem filtro: como antes (sem escurecer)
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  if (!w || !h) return img;
  let c = ESCURAS.get(img);
  if (!c || c.width !== w || c.height !== h) {
    c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.filter = 'brightness(0.82)'; g.drawImage(img, 0, 0, w, h);
    ESCURAS.set(img, c);
  }
  return c;
}
function boneImg(ctx, pc, a, b, wa, wb, back, wk = 1) { // wk: largura da parte (aba Personagens)
  const { t } = pc, img = back ? escura(ctx, pc.img) : pc.img, s = t.escala ?? 1;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const h = (L + wa + wb) * s, w = h * img.width / (img.height || 1) * wk;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2 + (t.giro || 0) * Math.PI / 180);
  ctx.drawImage(img, -w / 2 + (t.x || 0), (L + wb - wa) / 2 - h / 2 + (t.y || 0), w, h); // escala a partir do meio da peça
  ctx.restore();
}
// imagem centrada num ponto (cabeça, mão), girada pelo ângulo ang; size = lado da imagem com escala 1
function pointImg(ctx, pc, c, ang, size, back, sx = 1, sy = 1) { // sx/sy: largura/altura da parte (aba Personagens)
  const { t } = pc, img = back ? escura(ctx, pc.img) : pc.img, s = t.escala ?? 1; // 5.2: escura = cópia já escurecida
  const h = size * s * sy, w = size * s * img.width / (img.height || 1) * sx;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(ang + (t.giro || 0) * Math.PI / 180);
  ctx.drawImage(img, -w / 2 + (t.x || 0), -h / 2 + (t.y || 0), w, h);
  ctx.restore();
}

// 5.0: membro "rubber hose" (peças bracoInteiro / pernaInteira): a imagem inteira, em pé (topo = a),
// vai fatiada ao longo de uma curva que sai de a, passa pela articulação m (cotovelo/joelho das poses)
// e chega em b — dobra como mangueira em vez de quebrar no cotovelo/joelho. wa/wb = pontas
// arredondadas além de a e de b. Devolve a direção final da curva (para a mão).
function hoseImg(ctx, pc, a, m, b, wa, wb, back, wk = 1) {
  const { t } = pc, img = back ? escura(ctx, pc.img) : pc.img, s = t.escala ?? 1; // 5.2: escura = cópia já escurecida
  const c = V(2 * m.x - (a.x + b.x) / 2, 2 * m.y - (a.y + b.y) / 2); // controle: a curva passa por m no meio
  const N = 28, pts = [a];
  for (let i = 1; i <= N; i++) { const u = i / N, v = 1 - u; pts.push(V(v * v * a.x + 2 * v * u * c.x + u * u * b.x, v * v * a.y + 2 * v * u * c.y + u * u * b.y)); }
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const Lc = acc[N] || 1;
  const d0 = Math.atan2(c.y - a.y, c.x - a.x), d1 = Math.atan2(b.y - c.y, b.x - c.x);
  // ponto e direção a uma distância u ao longo da curva (antes de a / depois de b: segue reto)
  const at = u => {
    if (u <= 0) return { p: V(a.x + Math.cos(d0) * u, a.y + Math.sin(d0) * u), ang: d0 };
    if (u >= Lc) return { p: V(b.x + Math.cos(d1) * (u - Lc), b.y + Math.sin(d1) * (u - Lc)), ang: d1 };
    let i = 1; while (acc[i] < u) i++;
    const k = (u - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), p = lerp(pts[i - 1], pts[i], k);
    return { p, ang: Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x) };
  };
  // a largura vem do membro esticado (não engorda nem afina ao dobrar)
  const Lref = (Math.hypot(m.x - a.x, m.y - a.y) + Math.hypot(b.x - m.x, b.y - m.y) + wa + wb) * s;
  const w = Lref * img.width / (img.height || 1) * wk, total = Lc + wa + wb, start = (Lc + wb - wa) / 2 - total * s / 2; // escala a partir do meio
  const S = 32, sh = img.height / S, seg = total * s / S;
  ctx.save();
  for (let i = 0; i < S; i++) {
    const { p, ang } = at(start + (i + 0.5) * seg);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang - Math.PI / 2);
    ctx.drawImage(img, 0, i * sh, img.width, sh, -w / 2, -seg * 0.65, w, seg * 1.3); // fatias sobrepostas: sem frestas na dobra
    ctx.restore();
  }
  ctx.restore();
  return d1;
}
// deslocamento X/Y do editor de artes (ombro/quadril do rubber hose), no sentido do tronco
let TU = V(0, -1);
// x = para a frente do tronco, y = para baixo ao longo do tronco
const hoseShift = (p, t) => { const x = t.x || 0, y = t.y || 0; return V(p.x - TU.y * x - TU.x * y, p.y + TU.x * x - TU.y * y); };

// 5.0 Personagens: desenha fn() esticado em volta do ponto c — sy ao longo da direção ang (0 = para baixo
// na tela, como os ossos), sx na largura. Usado na mão e na cabeça desenhadas pelo jogo.
function scaledAt(ctx, c, ang, sx, sy, fn) {
  if (sx === 1 && sy === 1) return fn();
  ctx.save();
  ctx.translate(c.x, c.y); ctx.rotate(ang); ctx.scale(sx, sy); ctx.rotate(-ang); ctx.translate(-c.x, -c.y);
  fn();
  ctx.restore();
}

function limb(ctx, a, b, wa, wb, color, opts) {
  part(ctx, capsule(a, b, wa + OUTW, wb + OUTW), capsule(a, b, wa, wb), color, opts);
}

// ---------- corpo ----------
function drawLeg(ctx, L, ch, back) {
  const k = back ? 0.82 : 1;
  const skin = shade(ch.skin, k), shorts = shade(ch.shorts, k), acc = shade(ch.shortsAccent, k);
  const style = ch.shortsStyle || 'faixa';
  const wc = PT('coxa').largura, wn = PT('canela').largura, wp = PT('pe').largura; // 5.0 Personagens: grossura
  const P = PEC ? (back && PEC.peTras ? { ...PEC, pe: PEC.peTras } : PEC) : {}; // 5.0: pé de trás próprio, se enviado
  // 5.0: rubber hose — a perna vem antes, para o pé ficar na frente dela (já traz a perna da bermuda)
  if (P.pernaInteira) hoseImg(ctx, P.pernaInteira, hoseShift(L.hip, P.pernaInteira.t), L.knee, L.ank, 11 * wc, (5 + MUSC * 0.3) * wn, back, wc);
  if (P.pe) {
    // pé: deitado, calcanhar à esquerda e ponta à direita, ao longo de tornozelo→ponta
    const r = 5 * Math.sqrt(FOOTK), toe = FOOTK === 1 ? L.toe : lerp(L.ank, L.toe, FOOTK);
    ctx.save(); ctx.translate(L.ank.x, L.ank.y); ctx.rotate(Math.atan2(toe.y - L.ank.y, toe.x - L.ank.x));
    const { t } = P.pe, img = back ? escura(ctx, P.pe.img) : P.pe.img; // 5.2: escura = cópia já escurecida
    const s = t.escala ?? 1, len = (Math.hypot(toe.x - L.ank.x, toe.y - L.ank.y) + r * 2.2) * s, hh = len * img.height / (img.width || 1) * wp;
    ctx.rotate((t.giro || 0) * Math.PI / 180);
    ctx.drawImage(img, -r * s + (t.x || 0), -hh / 2 + (t.y || 0), len, hh);
    ctx.restore();
  } else {
  limb(ctx, L.ank, FOOTK === 1 ? L.toe : lerp(L.ank, L.toe, FOOTK), 5 * Math.sqrt(FOOTK) * wp, 4 * FOOTK * wp, skin);
  // 5.0 Colagem: pé de pato (nadadeira) calçado na areia (Seu Pé de Pato)
  if (ch.fins) {
    const dx = L.toe.x - L.ank.x, dy = L.toe.y - L.ank.y, Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln, nx = -uy, ny = ux;
    const tip = V(L.toe.x + ux * 16, L.toe.y + uy * 16);
    const fin = [V(L.ank.x + nx * 4, L.ank.y + ny * 4), V(tip.x + nx * 8, tip.y + ny * 8), V(tip.x + ux * 2, tip.y + uy * 2), V(tip.x - nx * 8, tip.y - ny * 8), V(L.ank.x - nx * 4, L.ank.y - ny * 4)];
    const finO = fin.map(p => V(p.x + (p.x - L.ank.x) * 0.08, p.y + (p.y - L.ank.y) * 0.08));
    part(ctx, finO, fin, shade(ch.fins, k));
    ctx.strokeStyle = shade(ch.fins, 0.7 * k); ctx.lineWidth = 1.4;
    for (const s of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(L.toe.x + nx * s * 0.5, L.toe.y + ny * s * 0.5); ctx.lineTo(tip.x + nx * s, tip.y + ny * s); ctx.stroke(); }
  }
  }
  if (P.pernaInteira) return;
  if (P.canela) boneImg(ctx, P.canela, L.knee, L.ank, (7 + MUSC * 1.6) * wn, (5 + MUSC * 0.3) * wn, back, wn);
  else limb(ctx, L.knee, L.ank, (7 + MUSC * 1.6) * wn, (5 + MUSC * 0.3) * wn, skin); // panturrilha
  if (P.coxa) { boneImg(ctx, P.coxa, L.hip, L.knee, 11 * wc, (7 + MUSC * 0.6) * wc, back, wc); return; } // a coxa enviada já traz a bermuda
  limb(ctx, L.hip, L.knee, (9.5 + MUSC * 1.6) * wc, (7 + MUSC * 0.6) * wc, skin);
  const end = lerp(L.hip, L.knee, style === 'sunga' ? 0.2 : 0.58);
  limb(ctx, L.hip, end, 11 * wc, 10 * wc, shorts);
  if (style === 'faixa') { ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); const a = lerp(L.hip, end, 0.15); ctx.moveTo(a.x + 5 * wc, a.y); ctx.lineTo(end.x + 5 * wc, end.y); ctx.stroke(); }
  if (style === 'florida') for (const t of [0.25, 0.55, 0.85]) { const p = lerp(L.hip, end, t); ctx.beginPath(); ctx.arc(p.x + (t > 0.5 ? 3 : -3) * wc, p.y, 2.2, 0, TAU); ctx.fillStyle = acc; ctx.fill(); }
}

function drawArm(ctx, A, ch, back, sleeve) {
  const k = back ? 0.82 : 1;
  const skin = shade(ch.skin, k);
  const wb = PT('braco').largura, wa = PT('antebraco').largura, MO = PT('mao'); // 5.0 Personagens: grossura e mão
  const P = PEC ? (back && PEC.maoTras ? { ...PEC, mao: PEC.maoTras } : PEC) : {}; // 5.0: mão de trás própria, se enviada
  if (P.bracoInteiro) { // 5.0: rubber hose — braço inteiro em curva e a mão na ponta, na direção do fim da curva
    // os dois ombros saem do mesmo buraco da regata (o de trás fica 12 px atrás no esqueleto)
    const bt = P.bracoInteiro.t, end = hoseImg(ctx, P.bracoInteiro, hoseShift(A.sh, back ? { x: (bt.x || 0) + 12, y: bt.y } : bt), A.el, A.ha, (6.4 + MUSC * 1.9) * wb, (4.2 + MUSC * 0.4) * wa, back, wb);
    const hr = 5.6 * HANDK, hand = capsule(A.ha, A.ha, hr, hr), handO = capsule(A.ha, A.ha, hr + OUTW, hr + OUTW);
    if (P.mao) pointImg(ctx, P.mao, A.ha, end - Math.PI / 2, (hr + OUTW) * 2.4, back, MO.largura, MO.altura);
    else scaledAt(ctx, A.ha, end - Math.PI / 2, MO.largura, MO.altura, () => part(ctx, handO, hand, skin));
    return;
  }
  if (P.antebraco) boneImg(ctx, P.antebraco, A.el, A.ha, (5.2 + MUSC * 1.2) * wa, (4.2 + MUSC * 0.4) * wa, back, wa);
  else limb(ctx, A.el, A.ha, (5.2 + MUSC * 1.2) * wa, (4.2 + MUSC * 0.4) * wa, skin);
  // braço de academia: mais grosso no meio (bíceps), afinando no cotovelo
  if (P.braco) boneImg(ctx, P.braco, A.sh, A.el, (6.4 + MUSC * 1.9) * wb, (5.2 + MUSC * 0.7) * wb, back, wb);
  else if (MUSC > 0) { const mid = lerp(A.sh, A.el, 0.45); limb(ctx, mid, A.el, (6.4 + MUSC * 1.9) * wb, (5.2 + MUSC * 0.7) * wb, skin); limb(ctx, A.sh, mid, (6.4 + MUSC * 1.4) * wb, (6.4 + MUSC * 1.9) * wb, skin); }
  else limb(ctx, A.sh, A.el, 6.4 * wb, 5.2 * wb, skin);
  // 5.0 Colagem: tatuagem de traço no braço da frente (punk)
  if (!back && ch.tattoo && !P.braco) {
    const c = lerp(A.sh, A.el, 0.45), dx = A.el.x - A.sh.x, dy = A.el.y - A.sh.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    ctx.strokeStyle = ch.tattoo; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5, rr = 3.6; const x = c.x + Math.cos(a) * rr, y = c.y + Math.sin(a) * rr; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c.x - uy * 6 + ux * 6, c.y + ux * 6 + uy * 6); ctx.lineTo(c.x + uy * 6 + ux * 6, c.y - ux * 6 + uy * 6); ctx.stroke();
  }
  // mão
  const hr = 5.6 * HANDK, hand = capsule(A.ha, A.ha, hr, hr), handO = capsule(A.ha, A.ha, hr + OUTW, hr + OUTW);
  const hAng = Math.atan2(A.ha.y - A.el.y, A.ha.x - A.el.x) - Math.PI / 2;
  if (P.mao) pointImg(ctx, P.mao, A.ha, hAng, (hr + OUTW) * 2.4, back, MO.largura, MO.altura);
  else scaledAt(ctx, A.ha, hAng, MO.largura, MO.altura, () => part(ctx, handO, hand, skin));
  if (P.braco) return; // o braço enviado já traz a manga; antebraço enviado traz os acessórios do pulso
  if (sleeve) limb(ctx, A.sh, lerp(A.sh, A.el, 0.5), 8 * wb, 7.5 * wb, shade(ch.top, k));
  if (!back && ch.wrist && !P.antebraco) {
    const w = ch.wristColor || ch.topAccent;
    if (ch.wrist === 'munhequeira') limb(ctx, lerp(A.el, A.ha, 0.62), lerp(A.el, A.ha, 0.88), 6.2 * wa, 5.6 * wa, w);
    else if (ch.wrist === 'spikes') {
      // 5.0 Colagem: pulseira de spikes (Tito)
      const a = lerp(A.el, A.ha, 0.6), b = lerp(A.el, A.ha, 0.86);
      limb(ctx, a, b, 6.4, 5.8, '#1d1a22');
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      for (const t of [0.2, 0.5, 0.8]) {
        const m = lerp(a, b, t);
        for (const s of [1, -1]) {
          const base = V(m.x + nx * 6 * s, m.y + ny * 6 * s);
          ctx.beginPath(); ctx.moveTo(base.x - dx / L * 2.2, base.y - dy / L * 2.2); ctx.lineTo(base.x + nx * 4.5 * s, base.y + ny * 4.5 * s); ctx.lineTo(base.x + dx / L * 2.2, base.y + dy / L * 2.2);
          ctx.closePath(); ctx.fillStyle = '#e8e8ee'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.stroke();
        }
      }
    }
    else if (ch.wrist === 'relogio') { const c = lerp(A.el, A.ha, 0.72); part(ctx, capsule(c, c, 5 + OUTW, 5 + OUTW), capsule(c, c, 5, 5), '#2a2a3a'); ctx.beginPath(); ctx.arc(c.x, c.y, 2.4, 0, TAU); ctx.fillStyle = '#9be7ff'; ctx.fill(); }
    else if (ch.wrist === 'pulseiras') [[0.6, '#ffd21a'], [0.72, w], [0.84, '#1fbf6a']].forEach(([t, col]) => { const a = lerp(A.el, A.ha, t - 0.03), b = lerp(A.el, A.ha, t + 0.03); limb(ctx, a, b, 5.4, 5.4, col); });
  }
}

function drawTorso(ctx, sk, ch) {
  const { P, N } = sk;
  if (PEC && PEC.tronco) { // tronco enviado: blusa, bermuda e acessórios do peito vêm na imagem
    const L = Math.hypot(N.x - P.x, N.y - P.y) || 1;
    boneImg(ctx, PEC.tronco, N, P, L * 0.04, L * 0.1, false, PT('tronco').largura);
    return;
  }
  const d = V(N.x - P.x, N.y - P.y), L = Math.hypot(d.x, d.y) || 1;
  const wt = PT('tronco').largura; // 5.0 Personagens: largura do tronco (todas as medidas de lado a lado)
  const n = V(-d.y / L * wt, d.x / L * wt);
  const ring = (ws, extra = 0) => {
    // contorno do tronco: [k, meia largura] de baixo para cima, arredondado
    const left = ws.map(([k, w]) => V(P.x + d.x * k + n.x * (w + extra), P.y + d.y * k + n.y * (w + extra)));
    const right = ws.map(([k, w]) => V(P.x + d.x * k - n.x * (w + extra), P.y + d.y * k - n.y * (w + extra))).reverse();
    return [...left, ...right];
  };
  // sarado: ombros largos e cintura fina (corpo em V)
  const body = [[-0.06, 13], [0.15, 14 - MUSC], [0.5, 13 - MUSC * 0.5], [0.8, 16 + MUSC * 4], [0.95, 15 + MUSC * 4.5], [1.0, 11 + MUSC * 2]];
  const topStyle = ch.topStyle || 'regata';
  // pele (aparece no cropped)
  part(ctx, ring(body, OUTW), ring(body), ch.skin);
  // blusa
  const shirtFrom = topStyle === 'cropped' ? 0.55 : 0.12;
  const shirt = body.filter(([k]) => k >= shirtFrom);
  shirt.unshift([shirtFrom, 14]);
  part(ctx, ring(shirt, OUTW), ring(shirt), ch.top);
  const across = (k, w, color) => { const m = V(P.x + d.x * k, P.y + d.y * k); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x - n.x * 12, m.y - n.y * 12); ctx.lineTo(m.x + n.x * 12, m.y + n.y * 12); ctx.stroke(); };
  if (topStyle === 'regata') across(0.55, 3.5, ch.topAccent);
  if (topStyle === 'listrada') { across(0.4, 3.2, ch.topAccent); across(0.58, 3.2, ch.topAccent); across(0.76, 3.2, ch.topAccent); }
  // 5.0 Colagem: blusa de girafa (Dadá) — manchas irregulares na cor de destaque
  if (topStyle === 'girafa') {
    ctx.save(); path(ctx, ring(shirt)); ctx.clip();
    const spots = [[0.3, -7, 5], [0.34, 6, 4], [0.52, -1, 5.5], [0.7, -8, 4.5], [0.72, 7, 5], [0.88, -1, 4]];
    for (const [k, w, r] of spots) {
      const m = V(P.x + d.x * k + n.x * w, P.y + d.y * k + n.y * w);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + k * 9, rr = r * (0.75 + ((i * 7 + k * 31) % 5) * 0.09); ctx.lineTo(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fillStyle = ch.topAccent; ctx.fill();
    }
    ctx.restore();
  }
  // 5.0 Colagem: manto com moedas de ouro costuradas (Mestre Arcano)
  if (topStyle === 'moedas') {
    for (const [k, w] of [[0.3, -6], [0.3, 6], [0.5, 0], [0.7, -7], [0.7, 7], [0.88, 0]]) {
      const m = V(P.x + d.x * k + n.x * w, P.y + d.y * k + n.y * w);
      ctx.beginPath(); ctx.arc(m.x, m.y, 2.8, 0, TAU); ctx.fillStyle = ch.topAccent; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
    }
  }
  if (topStyle === 'camiseta') { const c = V(P.x + d.x * 0.97, P.y + d.y * 0.97); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x + 2, c.y + 2, 5, 0.2, Math.PI - 0.2); ctx.stroke(); }
  // bermuda (cintura)
  const sunga = ch.shortsStyle === 'sunga';
  const shorts = [[-0.08, 13.5], [sunga ? 0.08 : 0.16, 14.5]];
  part(ctx, ring(shorts, OUTW), ring(shorts), ch.shorts);
  // 5.0 Colagem: corrente de ouro no pescoço (chique)
  if (ch.chain) {
    const a = V(P.x + d.x * 0.97 + n.x * 9, P.y + d.y * 0.97 + n.y * 9), b = V(P.x + d.x * 0.97 - n.x * 9, P.y + d.y * 0.97 - n.y * 9);
    const lo = V(P.x + d.x * 0.78, P.y + d.y * 0.78);
    ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(lo.x, lo.y, b.x, b.y); ctx.stroke();
    ctx.strokeStyle = ch.chain; ctx.lineWidth = 2; ctx.setLineDash([2.2, 1.4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(lo.x * 0.5 + (a.x + b.x) * 0.25, lo.y * 0.5 + (a.y + b.y) * 0.25 + 1.5, 2.4, 0, TAU); ctx.fillStyle = ch.chain; ctx.fill(); ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 0.8; ctx.stroke();
  }
  // 5.0 Colagem: câmera fotográfica pendurada no peito (Tito)
  if (ch.prop === 'camera') {
    const a = V(P.x + d.x * 0.98 - n.x * 9, P.y + d.y * 0.98 - n.y * 9), c = V(P.x + d.x * 0.6 + n.x * 6, P.y + d.y * 0.6 + n.y * 6);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y - 4); ctx.stroke();
    const body = [V(c.x - 8, c.y - 5), V(c.x + 8, c.y - 5), V(c.x + 8, c.y + 6), V(c.x - 8, c.y + 6)];
    const bodyO = [V(c.x - 9.3, c.y - 6.3), V(c.x + 9.3, c.y - 6.3), V(c.x + 9.3, c.y + 7.3), V(c.x - 9.3, c.y + 7.3)];
    part(ctx, bodyO, body, '#2a2a33');
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(c.x - 8, c.y - 5, 16, 3); // faixa prateada
    ctx.beginPath(); ctx.arc(c.x + 1, c.y + 1.5, 4.6, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(c.x + 1, c.y + 1.5, 2.6, 0, TAU); ctx.fillStyle = '#5b7bd6'; ctx.fill();
    ctx.beginPath(); ctx.arc(c.x, c.y + 0.6, 0.9, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  }
  if (ch.extra === 'tooth') {
    const c = V(P.x + d.x * 0.9, P.y + d.y * 0.9);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(c.x, c.y - 2, 9, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c.x - 3, c.y + 7); ctx.lineTo(c.x + 3, c.y + 7); ctx.lineTo(c.x, c.y + 13); ctx.closePath(); ctx.fillStyle = '#fffbea'; ctx.fill(); ctx.stroke();
  }
}

// 5.0 Personagens: o pescoço é desenhado atrás do tronco e sai dele a "encaixe" (padrão 25%) do próprio
// comprimento, contando da base para cima: a base fica escondida atrás da gola, sem ponta solta no ombro.
function drawNeck(ctx, ch, sk) {
  const PN = PT('pescoco'), wn = PN.largura, e = Math.max(0, Math.min(0.6, PN.encaixe ?? 0.25));
  const top = lerp(sk.N, sk.H, 0.7), k = e / (1 - e);
  const base = V(sk.N.x + (sk.N.x - top.x) * k, sk.N.y + (sk.N.y - top.y) * k); // N fica a e do comprimento, a partir da base
  if (PEC && PEC.pescoco) boneImg(ctx, PEC.pescoco, top, base, 5, 1, false, wn); // 5.0: pescoço enviado no editor de artes
  else limb(ctx, base, top, 5 * wn, 5 * wn, shade(ch.skin, 0.88));
}

function drawHead(ctx, ch, sk, face, time) {
  const CB = PT('cabeca'); // 5.0 Personagens
  if (PEC && PEC.cabeca) { // cabeça enviada (cabelo, rosto e chapéu)
    // 5.2: rosto de agonia — na pose de rosto triste ou tonto usa a "Cabeça triste" enviada (mesmo lugar e tamanho)
    const cab = (face === 'sad' || face === 'dizzy') && PEC.cabecaTriste ? PEC.cabecaTriste : PEC.cabeca;
    pointImg(ctx, cab, sk.H, sk.headAng, 46 * HEAD * 2.6, false, CB.largura, CB.altura); return;
  }
  // altura/largura da cabeça: esticada ao longo do eixo da cabeça (ângulo + π: a cabeça "aponta" para cima)
  scaledAt(ctx, sk.H, sk.headAng + Math.PI, CB.largura, CB.altura, () => {
    ctx.save();
    ctx.translate(sk.H.x, sk.H.y);
    ctx.scale(HEAD, HEAD);
    drawChibiHead(ctx, ch, sk.headAng, face, time, HEADOUT, CARIC); // contorno da cabeça pela metade, como o corpo
    ctx.restore();
  });
}

// 5.2 Membros: desenha o membro (fn) com tamanho s, crescendo a partir da raiz (ombro/quadril): osso, grossura,
// mão/pé e peças enviadas, tudo junto. s = 1 não mexe em nada (mesmo caminho de antes).
function membro(ctx, raiz, s, fn) {
  if (s === 1) return fn();
  ctx.save();
  ctx.translate(raiz.x, raiz.y); ctx.scale(s, s); ctx.translate(-raiz.x, -raiz.y);
  fn();
  ctx.restore();
}
// cópia do esqueleto com os membros no tamanho desenhado (para o editor desenhar as juntas no lugar certo)
function esqueletoVisto(sk) {
  const MB = RG.membros || {};
  const esc = (o, raiz, s) => { if (s === 1) return o; const r = {}; for (const [k, p] of Object.entries(o)) r[k] = V(raiz.x + (p.x - raiz.x) * s, raiz.y + (p.y - raiz.y) * s); return r; };
  return { ...sk, legF: esc(sk.legF, sk.legF.hip, MB.pernaF ?? 1), legB: esc(sk.legB, sk.legB.hip, MB.pernaB ?? 1), armF: esc(sk.armF, sk.armF.sh, MB.bracoF ?? 1), armB: esc(sk.armB, sk.armB.sh, MB.bracoB ?? 1) };
}

// 5.0 Personagens: esqueleto do último atleta desenhado ({ sk: pontos, m: matriz do desenho → pixels do canvas, rig })
let ULT = null;
export const ultimoEsqueleto = () => ULT;

// Desenha o atleta no estilo Pincel. Mesma assinatura do drawChibi.
// opts (estilo Colagem): { cabeca, contorno, contornoCabeca, maos, pes, rosto } — versão caricata
export function drawBrush(ctx, ch, pose, time, opts = null) {
  const o = opts || {};
  RG = o.rig || rigDe(ch && ch.id); // 5.0 Personagens: rig deste atleta (padrão + ajustes próprios)
  HEAD = o.cabeca ?? 0.43; OUTW = o.contorno ?? 1.3; HEADOUT = o.contornoCabeca ?? 0.5; HANDK = o.maos ?? 1; FOOTK = o.pes ?? 1; CARIC = o.rosto || null; BODY = o.corpo ?? 1; MUSC = o.musculo ?? 0; PEC = o.pecas || null;
  const W = ctx.canvas.width;
  ctx.clearRect(0, 0, W, W);
  ctx.save();
  ctx.translate(W / 2, W - 8);
  ctx.scale(W / 256, W / 256);
  ctx.lineJoin = 'round';
  const sk = skeleton(pose);
  ULT = { sk: esqueletoVisto(sk), m: ctx.getTransform(), rig: RG, id: ch && ch.id }; // 5.0 Personagens: o editor desenha as juntas por cima
  TU = V(Math.sin(pose.torso + pose.bodyRot), -Math.cos(pose.torso + pose.bodyRot)); // 5.0: sentido do tronco (ombro/quadril do rubber hose)
  const sleeve = ch.topStyle === 'camiseta';
  const MB = RG.membros || {}; // 5.2 Membros: tamanho de cada perna e braço
  membro(ctx, sk.armB.sh, MB.bracoB ?? 1, () => drawArm(ctx, sk.armB, ch, true, sleeve));
  membro(ctx, sk.legB.hip, MB.pernaB ?? 1, () => drawLeg(ctx, sk.legB, ch, true));
  drawNeck(ctx, ch, sk); // 5.0 Personagens: atrás do tronco
  drawTorso(ctx, sk, ch);
  const legOnTop = pose.legF.hip > 1.6 || pose.legF.hip < -1.8 || Math.abs(pose.bodyRot) > 1.2;
  const pernaF = () => membro(ctx, sk.legF.hip, MB.pernaF ?? 1, () => drawLeg(ctx, sk.legF, ch, false));
  if (!legOnTop) pernaF();
  drawHead(ctx, ch, sk, pose.face, time);
  if (legOnTop) pernaF();
  // 5.2: pausa técnica no guarda-sol — o item na mão da frente, ATRÁS da mão (a mão na frente, segurando; pedido do
  // Paulo, 23/12): desenhado antes do braço e um pouco acima, para a mão tapar só a parte de baixo
  membro(ctx, sk.armF.sh, MB.bracoF ?? 1, () => { if (pose.copo) drawItemMao(ctx, pose.copo.dx || pose.copo.dy ? V(sk.armF.ha.x + (pose.copo.dx || 0), sk.armF.ha.y - (pose.copo.dy || 0)) : sk.armF.ha, pose.copo); drawArm(ctx, sk.armF, ch, false, sleeve); });
  ctx.restore();
}

// 5.2: copo de plástico de praia (mate ou suco) na mão: c = { cor, tamanho, limao } (src/banco.js; cores em
// src/data/partida5.js → pausaTecnica.copo). Em pé, com gelo e canudo; o mate leva uma rodela de limão na borda.
// Desenhado atrás da mão: o fundo do copo fica na mão e o resto aparece acima dela.
// 5.2: item da pausa técnica na mão (src/banco.js → segura): mate e suco = copo desenhado; os outros = a imagem do
// item (editor de itens; carregada uma vez e guardada) ou o emoji, enquanto a imagem não chega ou se não houver
const IMG_ITEM = new Map();
function imgItem(src) {
  let im = IMG_ITEM.get(src);
  if (!im) { im = new Image(); im.src = src; IMG_ITEM.set(src, im); } // src relativo à página do jogo, como no menu (itemIcon)
  return im.complete && im.naturalWidth ? im : null;
}
function drawItemMao(ctx, h, c) {
  if (c.tipo === 'mate' || c.tipo === 'suco' || (!c.img && !c.emoji)) return drawCopo(ctx, h, c);
  const s = 26 * (+c.tamanho || 1) * 1.3, x = h.x + 1, y = h.y - s * 0.5; // o meio do item acima da mão
  const im = c.img && imgItem(c.img);
  ctx.save();
  if (im) { const r = im.naturalWidth / im.naturalHeight, w = r >= 1 ? s : s * r, hh = r >= 1 ? s / r : s; ctx.drawImage(im, x - w / 2, y - hh / 2, w, hh); }
  else if (c.emoji) { ctx.font = `${Math.round(s)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.emoji, x, y); }
  ctx.restore();
}
function drawCopo(ctx, h, c) {
  const k = (+c.tamanho || 1) * 1.3, hh = 17 * k, tw = 6.5 * k, bw = 4.8 * k, x = h.x + 1 * k, y0 = h.y - hh * 0.85, y1 = y0 + hh;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // canudo
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * k; ctx.beginPath(); ctx.moveTo(x + 1 * k, y0 + 4 * k); ctx.lineTo(x + 4.5 * k, y0 - 6 * k); ctx.stroke();
  ctx.strokeStyle = '#ff3d6e'; ctx.lineWidth = 1.8 * k; ctx.stroke();
  const copo = () => { ctx.beginPath(); ctx.moveTo(x - tw, y0); ctx.lineTo(x + tw, y0); ctx.lineTo(x + bw, y1); ctx.lineTo(x - bw, y1); ctx.closePath(); };
  // bebida (até um pouco abaixo da borda), gelo e o plástico por cima
  const yl = y0 + 3 * k, f = (yl - y0) / hh, wl = tw - (tw - bw) * f;
  ctx.beginPath(); ctx.moveTo(x - wl, yl); ctx.lineTo(x + wl, yl); ctx.lineTo(x + bw, y1); ctx.lineTo(x - bw, y1); ctx.closePath();
  ctx.fillStyle = c.cor || '#ff8a1a'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (const [dx, dy] of [[-2.5, 4.5], [1.8, 6.5], [-0.5, 9]]) ctx.fillRect(x + dx * k - 1.4 * k, y0 + dy * k - 1.4 * k, 2.8 * k, 2.8 * k);
  copo(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(x - tw + 2 * k, y0 + 2.5 * k); ctx.lineTo(x - bw + 1.6 * k, y1 - 2 * k); ctx.stroke();
  if (c.limao) { // rodela de limão na borda
    ctx.beginPath(); ctx.arc(x + tw - 0.5 * k, y0, 4.2 * k, Math.PI, TAU); ctx.closePath();
    ctx.fillStyle = '#7ed321'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}
