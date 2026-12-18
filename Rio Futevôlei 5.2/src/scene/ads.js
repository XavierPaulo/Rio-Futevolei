import * as THREE from 'three';
import { brands, rotation, pickLineup } from '../engine/brands.js';
import { drawBrandStrip, drawBrandFlag, onLogoImage, BRAND_FONTS } from '../art/logos.js';
import BANNERS from '../data/banners.js';
import PRAIA from '../data/praia.js'; // 5.0: rota, tempos e tamanho do avião (editor de seres da praia)

// Publicidade na arena: as marcas de src/data/brands.js aparecem em
//   • placas em volta da quadra (5.0: trocam de marca só a cada pausa técnica / troca de lado — nextBoards)
//   • faixa puxada por um avião (uma marca por passagem; 5.0: rota e tempos no editor de seres da praia)
//   • bandeirinha no poste da rede do lado mais afastado (troca de marca de tempos em tempos)
// Com o rodízio, cada marca aparece bem mais de 5 vezes numa partida.
export const ADS = {
  flagSwap: 20,      // s entre trocas da bandeirinha
  planeEvery: 60,    // s entre passagens do avião, se faltar em praia.js → aviao.intervalo
  planeFirst: 12,    // s até a primeira passagem, se faltar em praia.js → aviao.primeiro
};

// 5.0: tamanhos editáveis no editor de banners (src/data/banners.js); a base da placa fica na areia (base 0)
const num = (v, d, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, +v)) : d);
// tamanhos (m) a partir dos dados, com limites (usado também pelo editor de banners)
export function bannerSizes(d = BANNERS) {
  const P = d.placa || {}, F = d.faixa || {}, B = d.bandeira || {};
  return {
    board: { w: num(P.largura, 3, 0.5, 12), h: num(P.altura, 0.8, 0.2, 4), gap: num(P.espaco, 0, 0, 6), base: num(P.base, 0, 0, 3) },
    banner: { w: num(F.largura, 15, 3, 60), h: num(F.altura, 2.6, 0.5, 12) },
    flag: { w: num(B.largura, 1.35, 0.3, 4), h: num(B.altura, 0.92, 0.2, 3) },
  };
}
const SIZES = bannerSizes();
const BOARD = SIZES.board;
// placas: fileira do fundo (lado do mar, x de -12 a 12) e uma fileira atrás de cada linha de fundo (z de -6 a 6);
// quantas cabem depende da largura e do espaço. Ordem = caminho em U (fundo esquerdo → mar → fundo direito):
// placas vizinhas na lista são vizinhas na arena (para espalhar as marcas — ver spreadBrands)
export function boardSpots(board = BOARD) {
  const fill = len => {
    const pitch = board.w + board.gap, n = Math.max(1, Math.floor((len + board.gap) / pitch));
    return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch);
  };
  return [
    ...fill(12).reverse().map(z => ({ x: -12.3, z, ry: Math.PI / 2 })),
    ...fill(24).map(x => ({ x, z: -7.2, ry: 0 })),
    ...fill(12).map(z => ({ x: 12.3, z, ry: -Math.PI / 2 })),
  ];
}
const BOARD_SPOTS = boardSpots();
// 5.0: marcas das placas numa troca: lista ponderada (rodízio pelo peso) espalhada pelo caminho das placas —
// round robin ponderado (cada marca volta só depois das outras; a de peso maior aparece mais vezes), sem nunca
// repetir a marca da placa ao lado (com 2 marcas ou mais). round = nº da troca: a sequência anda uma placa,
// então toda placa muda de marca a cada troca.
export function spreadBrands(list, n, round = 0) {
  const ids = [...new Set(list.map(b => b.id))];
  if (!ids.length) return [];
  const byId = new Map(list.map(b => [b.id, b]));
  const w = new Map(ids.map(id => [id, list.filter(b => b.id === id).length]));
  const total = ids.reduce((s, id) => s + w.get(id), 0);
  const cur = new Map(ids.map(id => [id, 0]));
  const seq = [];
  for (let k = 0; k < n + round; k++) {
    let best = null;
    const prev = seq[k - 1];
    for (const id of ids) {
      cur.set(id, cur.get(id) + w.get(id));
      if (id === prev && ids.length > 1) continue; // nunca a mesma marca lado a lado
      if (best === null || cur.get(id) > cur.get(best)) best = id;
    }
    cur.set(best, cur.get(best) - total);
    seq.push(best);
  }
  return seq.slice(round).map(id => byId.get(id));
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// bandeira: só a logo (ou logo em cima e nome embaixo, com bandeira.soLogo desligado; desenho em src/art/logos.js → drawBrandFlag)
const drawFlag = drawBrandFlag;

// pano que ondula: desloca os vértices numa onda que cresce a partir da ponta presa
function waveCloth(geo, base, len, t, amp, freq, speed, axis = 'z') {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const k = Math.abs(x) / len;
    const off = Math.sin(Math.abs(x) * freq - t * speed + y * 0.6) * amp * k;
    pos.setXYZ(i, x, y + (axis === 'y' ? off : 0), axis === 'z' ? off : 0);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export function buildAds(root, { toon }) {
  const group = new THREE.Group();
  root.add(group);

  // texturas por marca (recriadas quando uma marca muda ou a fonte termina de carregar)
  const cache = new Map();
  const texFor = (brand, kind) => {
    const key = brand.id + ':' + kind;
    if (!cache.has(key)) {
      // 5.0: o desenho tem a proporção do banner (largura × altura do editor de banners): nada fica esticado
      const px = (W, w, h) => [W, Math.max(16, Math.round(W * h / w))];
      cache.set(key, kind === 'board' ? canvasTexture(...px(512, BOARD.w, BOARD.h), (g, w, h) => drawBrandStrip(g, brand, w, h))
        : kind === 'banner' ? canvasTexture(...px(1024, BANNER.w, BANNER.h), (g, w, h) => drawBrandStrip(g, brand, w, h))
          : canvasTexture(...px(256, FLAG.w, FLAG.h), (g, w, h) => drawFlag(g, brand, w, h)));
    }
    return cache.get(key);
  };
  const invalidate = () => { for (const t of cache.values()) t.dispose(); cache.clear(); shown.clear(); };
  const shown = new Map(); // material → marca mostrada agora
  const show = (mat, brand, kind) => {
    if (!brand || shown.get(mat) === brand.id + kind) return;
    shown.set(mat, brand.id + kind);
    mat.map = texFor(brand, kind);
    mat.needsUpdate = true;
  };
  brands.onChange(invalidate);
  onLogoImage(invalidate); // logo enviado como imagem terminou de carregar
  // fontes das marcas (a do nome de cada marca pode ser outra): redesenha quando terminam de carregar
  if (document.fonts) Promise.all(Object.keys(BRAND_FONTS).map(k => document.fonts.load(BRAND_FONTS[k][1].replace('{s}', 40)).catch(() => {}))).then(invalidate);

  // ---------- placas ----------
  const frameMat = toon('#26213a');
  const boards = BOARD_SPOTS.map(spot => {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ fog: true });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), mat);
    face.position.z = 0.04;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), mat);
    back.position.z = -0.04; back.rotation.y = Math.PI;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(BOARD.w + 0.1, BOARD.h + 0.1, 0.06), frameMat);
    if (BOARD.base > 0) for (const sx of [-1, 1]) { // 5.0: pernas só se a placa não estiver na areia
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, BOARD.base, 0.06), frameMat);
      leg.position.set(sx * (BOARD.w / 2 - 0.15), -BOARD.h / 2 - 0.05 - BOARD.base / 2, 0);
      g.add(leg);
    }
    g.add(frame, face, back);
    // 5.0: base da moldura encostada na areia (um pouquinho enterrada, por causa das ondulações da areia)
    g.position.set(spot.x, BOARD.base + BOARD.h / 2 + 0.05 - (BOARD.base > 0 ? 0 : 0.08), spot.z);
    g.rotation.y = spot.ry;
    group.add(g);
    return mat;
  });

  // ---------- bandeirinha no poste afastado da rede (z negativo, lado do mar) ----------
  const FLAG = { x: 0, z: -5.3, top: 4.1, w: SIZES.flag.w, h: SIZES.flag.h };
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, FLAG.top - 2.6, 6), toon('#e9e9e9'));
  mast.position.set(FLAG.x, (FLAG.top + 2.6) / 2, FLAG.z);
  group.add(mast);
  const flagGeo = new THREE.PlaneGeometry(FLAG.w, FLAG.h, 12, 4);
  flagGeo.translate(FLAG.w / 2, 0, 0); // presa no mastro pela borda esquerda
  const flagBase = Float32Array.from(flagGeo.attributes.position.array);
  const flagMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: true });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(FLAG.x, FLAG.top - FLAG.h / 2, FLAG.z);
  group.add(flag);

  // ---------- avião com faixa ----------
  const plane = new THREE.Group();
  // 5.0: monomotor de asa alta (como os aviões que puxam faixa na orla): fuselagem afinando até a
  // cauda, asa com montantes, estabilizadores, trem de pouso, cabine com janelas e hélice de 2 pás
  const white = toon('#f4f4f2'), red = toon('#d8322f'), dark = toon('#26213a'), glass = toon('#3f6d8f'), metal = toon('#b9bec6');
  const model = new THREE.Group(); // só o avião é ampliado; a faixa tem tamanho próprio
  // fuselagem: perfil girado (eixo do avião = x; nariz em +x)
  const prof = [[0.02, -2.35], [0.09, -2.25], [0.2, -1.7], [0.33, -0.9], [0.43, -0.2], [0.46, 0.6], [0.44, 1.35], [0.37, 1.85], [0.28, 2.05], [0.05, 2.08]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const fuseGeo = new THREE.LatheGeometry(prof, 18);
  fuseGeo.rotateZ(-Math.PI / 2);
  const fuse = new THREE.Mesh(fuseGeo, white);
  fuse.scale.set(1, 1.08, 0.92);
  // faixa vermelha ao longo do corpo e capô vermelho
  const stripeGeo = new THREE.LatheGeometry(prof.slice(2, 8).map(v => new THREE.Vector2(v.x + 0.012, v.y)), 18, Math.PI * 0.42, Math.PI * 0.16);
  stripeGeo.rotateZ(-Math.PI / 2);
  const stripeA = new THREE.Mesh(stripeGeo, red); stripeA.scale.copy(fuse.scale);
  const stripeB = stripeA.clone(); stripeB.rotation.x = Math.PI;
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.48, 0.42, 18, 1, true), red);
  cowl.rotation.z = -Math.PI / 2; cowl.position.x = 1.86;
  // cabine: janelas dos lados e para-brisa inclinado
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.86), glass);
  win.position.set(0.55, 0.2, 0);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.62), glass);
  shield.position.set(1.18, 0.33, 0); shield.rotation.z = -0.62;
  // asa alta com pontas arredondadas (vista de cima) e pontas vermelhas
  const half = 3.7, chord = 0.95;
  const ws = new THREE.Shape();
  ws.moveTo(-chord / 2, -half + 0.25); ws.lineTo(-chord / 2, half - 0.25); ws.quadraticCurveTo(-chord / 2, half, 0, half);
  ws.quadraticCurveTo(chord / 2, half, chord / 2, half - 0.25); ws.lineTo(chord / 2, -half + 0.25);
  ws.quadraticCurveTo(chord / 2, -half, 0, -half); ws.quadraticCurveTo(-chord / 2, -half, -chord / 2, -half + 0.25);
  const wingGeo = new THREE.ExtrudeGeometry(ws, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 2 });
  wingGeo.rotateX(Math.PI / 2);
  const wing = new THREE.Mesh(wingGeo, white);
  wing.position.set(0.55, 0.56, 0);
  for (const sz of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(chord * 0.98, 0.1, 0.55), red);
    tip.position.set(0.55, 0.53, sz * (half - 0.45));
    model.add(tip);
    // montante: do pé da fuselagem até o meio da asa
    const a0 = new THREE.Vector3(0.45, -0.22, sz * 0.38), a1 = new THREE.Vector3(0.6, 0.5, sz * 1.9);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, a0.distanceTo(a1), 5), metal);
    strut.position.copy(a0).add(a1).multiplyScalar(0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a1.clone().sub(a0).normalize());
    model.add(strut);
    // trem de pouso: perna e roda
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 5), metal);
    leg.position.set(1.15, -0.55, sz * 0.42); leg.rotation.x = sz * 0.45;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), dark);
    wheel.rotation.x = Math.PI / 2; wheel.position.set(1.15, -0.82, sz * 0.56);
    model.add(leg, wheel);
  }
  const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), dark);
  tailWheel.rotation.x = Math.PI / 2; tailWheel.position.set(-2.05, -0.2, 0);
  // estabilizador horizontal (trapézio) e deriva
  const hs = new THREE.Shape();
  hs.moveTo(0, -1.25); hs.lineTo(0.42, -1.2); hs.lineTo(0.7, 0); hs.lineTo(0.42, 1.2); hs.lineTo(0, 1.25); hs.lineTo(0, -1.25);
  const hGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.04, bevelEnabled: false });
  hGeo.rotateX(Math.PI / 2);
  const tailWing = new THREE.Mesh(hGeo, white);
  tailWing.position.set(-2.32, 0.08, 0);
  const vs = new THREE.Shape();
  vs.moveTo(-2.36, 0.05); vs.lineTo(-1.55, 0.12); vs.quadraticCurveTo(-1.9, 0.5, -2.12, 0.98); vs.lineTo(-2.42, 1.0); vs.lineTo(-2.36, 0.05);
  const vGeo = new THREE.ExtrudeGeometry(vs, { depth: 0.05, bevelEnabled: false });
  vGeo.translate(0, 0, -0.025);
  const fin = new THREE.Mesh(vGeo, red);
  // hélice: cubo cônico e duas pás (gira em torno do eixo do avião)
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 12), red);
  spinner.rotation.z = -Math.PI / 2; spinner.position.x = 2.2;
  const prop = new THREE.Group();
  for (const sy of [-1, 1]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 0.13), dark);
    blade.position.y = sy * 0.45; blade.rotation.y = sy * 0.35;
    prop.add(blade);
  }
  prop.position.x = 2.12;
  model.add(fuse, stripeA, stripeB, cowl, win, shield, wing, tailWheel, tailWing, fin, spinner, prop);
  model.scale.setScalar(2.4);
  plane.add(model);
  const TAIL = -2.2 * 2.4;
  const BANNER = { gap: 3.2, w: SIZES.banner.w, h: SIZES.banner.h };
  const bannerGeo = new THREE.PlaneGeometry(BANNER.w, BANNER.h, 24, 2);
  bannerGeo.translate(-BANNER.w / 2, 0, 0); // a faixa vai atrás do avião (x negativo)
  const bannerBase = Float32Array.from(bannerGeo.attributes.position.array);
  const bannerMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: true });
  const banner = new THREE.Mesh(bannerGeo, bannerMat);
  banner.position.set(TAIL - BANNER.gap, -0.6, 0);
  const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(TAIL, 0, 0), new THREE.Vector3(TAIL - BANNER.gap, -0.6, 0)]);
  plane.add(banner, new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: '#26213a' })));
  plane.visible = false;
  plane.scale.setScalar(1.3);
  group.add(plane);
  let flight = null; // { p: [[x, z]…], y, seg, d, brand }
  let passes = 0;
  // 5.0: o avião é só o do editor de seres da praia (src/data/praia.js → aviao): rotas por arena, como os
  // seres; sem rota na arena (ou sem os dados), ele não passa
  let aviao = PRAIA.aviao || null, arenaId = 'copacabana', proximo = null, forcar = null;
  const rotasAviao = () => { const r = (aviao && aviao.rotas) || {}; return ((arenaId === 'urca2' ? r.urca2 : r.padrao) || []).filter(x => (x.pontos || []).length >= 2); };
  const rumo = (a, b) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  let lineup = pickLineup(); // as marcas desta partida (ver reshuffle)
  let boardRound = 0, boardKey = '', boardSet = []; // 5.0: troca das placas (só na pausa técnica)

  const api = {
    group,
    auto: true, // false = o avião só passa quando pedido (prévia do editor de seres da praia)
    // 5.0: arena da partida (urca2 usa as rotas do avião da Urca 2; as outras, as rotas padrão)
    // 5.2: trocou de arena (ex.: da partida de fundo dos menus, em Copacabana, para a partida na Urca 2): o avião que
    // estava no ar some e a contagem da primeira passagem recomeça; antes ele seguia com a altura da rota da arena
    // anterior (4,8 m da rota padrão em vez dos 17 m da Urca 2)
    setArena(id) {
      const novo = id || 'copacabana';
      if (novo !== arenaId) { flight = null; plane.visible = false; proximo = null; }
      arenaId = novo;
    },
    // 5.0 editor: troca os dados do avião (praia.js → aviao) e faz o avião passar agora (rota pelo índice)
    setAviao(d) { aviao = d || null; if (aviao) plane.scale.setScalar(aviao.tamanho ?? 1.3); },
    voar(rotaIdx = null) { forcar = rotaIdx ?? -1; flight = null; plane.visible = false; },
    get voando() { return !!flight; },
    plane,
    update(t, camera) {
      const list = rotation(lineup);
      if (!list.length) return;
      // placas: marcas espalhadas (nunca a mesma lado a lado); só mudam na pausa técnica (nextBoards)
      const key = boardRound + ':' + list.map(b => b.id).join(',');
      if (key !== boardKey) { boardKey = key; boardSet = spreadBrands(list, boards.length, boardRound); }
      boards.forEach((mat, i) => show(mat, boardSet[i], 'board'));
      // bandeirinha: troca de marca e tremula; vira para a câmera para ficar legível
      show(flagMat, list[Math.floor(t / ADS.flagSwap + 4) % list.length], 'flag');
      waveCloth(flagGeo, flagBase, FLAG.w, t, 0.09, 6, 7);
      if (camera) flag.rotation.y = Math.atan2(camera.position.x - FLAG.x, camera.position.z - FLAG.z);

      // avião: primeira passagem, intervalo e rota vêm de praia.js → aviao (editor de seres da praia)
      if (aviao && proximo == null) proximo = t + (aviao.primeiro ?? ADS.planeFirst);
      const due = !!aviao && aviao.ligado !== false && t >= proximo;
      const rotas = aviao ? rotasAviao() : [];
      if (!flight && (forcar != null || (due && api.auto)) && rotas.length) {
        const r = forcar != null && rotas[forcar] ? rotas[forcar] : rotas[Math.floor(Math.random() * rotas.length)];
        forcar = null;
        const pts = r.pontos.map(([x, z]) => [x, z]);
        if (r.sentido === 'ambos' && Math.random() < 0.5) pts.reverse();
        flight = { p: pts, y: r.altura ?? 5, seg: 0, d: 0, brand: list[passes % list.length] };
        passes++;
        proximo = t + (aviao.intervalo ?? ADS.planeEvery);
        show(bannerMat, flight.brand, 'banner');
        plane.rotation.set(0, rumo(pts[0], pts[1]), 0);
        plane.scale.setScalar(aviao.tamanho ?? 1.3);
        plane.visible = true;
      }
      if (flight && flight.p) { // 5.0: voo por uma rota editada
        const dt = Math.max(0, Math.min(0.1, t - (flight.tAnt ?? t))); flight.tAnt = t;
        let anda = (aviao.velocidade ?? 9) * dt;
        while (anda > 0 && flight.p[flight.seg + 1]) {
          const a = flight.p[flight.seg], b = flight.p[flight.seg + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (flight.d + anda < L) { flight.d += anda; anda = 0; } else { anda -= L - flight.d; flight.d = 0; flight.seg++; }
        }
        const a = flight.p[flight.seg], b = flight.p[flight.seg + 1];
        if (!b) { flight = null; plane.visible = false; }
        else {
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = flight.d / L;
          plane.position.set(a[0] + (b[0] - a[0]) * u, flight.y + Math.sin(t * 0.8) * 0.6, a[1] + (b[1] - a[1]) * u);
          // vira aos poucos para o rumo do trecho
          const ry = rumo(a, b);
          let dr = ry - plane.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
          plane.rotation.set(Math.sin(t * 1.3) * 0.05, plane.rotation.y + dr * Math.min(1, dt * 2.5), 0);
          prop.rotation.x = t * 40;
          waveCloth(bannerGeo, bannerBase, BANNER.w, t, 0.35, 0.9, 6);
        }
      }
    },
    // quantas vezes cada marca já apareceu no avião (para testes)
    get passes() { return passes; },
    // nova partida: sorteia as marcas dela (avião em voo termina com a faixa que já tem)
    reshuffle() { lineup = pickLineup(); boardRound = 0; },
    // 5.0: pausa técnica (troca de lado ou tempo técnico): as placas trocam de marca
    nextBoards() { boardRound++; },
    get boardBrands() { return boardSet.map(b => b.id); }, // testes
    get lineup() { return [...lineup]; },
  };
  return api;
}
