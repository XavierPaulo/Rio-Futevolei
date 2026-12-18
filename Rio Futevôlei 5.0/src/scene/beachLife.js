// 4.0: vida praiana — de tempos em tempos (30 s a 1 min) alguém passa pela arena, longe da quadra:
// siri, gaivota (voando), vendedor ambulante, banhista, cachorro caramelo ou tartaruga (na água).
// 5.0: os seres, a arte (emoji ou imagem), o tamanho e as rotas por arena vêm de src/data/praia.js
// (editor: docs/editor-praia.html, que usa este mesmo módulo na prévia da Urca 2).
import * as THREE from 'three';
import PRAIA from '../data/praia.js';

const FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

// emoji desenhado num canvas (com o emoji pequeno do canto e a cor por cima, como na 4.0)
function emojiCanvas(k) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  // 5.0: os emojis (Windows) olham para a esquerda: desenhados espelhados, para a frente ficar à direita como nas imagens
  g.translate(128, 0); g.scale(-1, 1);
  g.font = '100px ' + FONT;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(k.emoji || '❓', 64, 70);
  g.setTransform(1, 0, 0, 1, 0, 0); // o emoji do canto fica sem espelhar, do lado da frente
  if (k.extra) { g.font = '44px ' + FONT; g.fillText(k.extra, 100, 96); }
  if (k.tom) {
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = Math.max(0, Math.min(1, k.tomForca ?? 0.55));
    g.fillStyle = k.tom; g.fillRect(0, 0, 128, 128);
  }
  return c;
}

// caminho de uma rota com o desvio sorteado dentro da faixa (perpendicular a cada trecho)
function caminho(rota, inverte) {
  let p = (rota.pontos || []).map(([x, z]) => [x, z]);
  if (p.length < 2) return null;
  if (inverte) p.reverse();
  const off = ((rota.faixa || 0) * (Math.random() - 0.5));
  if (off) {
    const q = p.map((pt, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      return [pt[0] - dz / L * off, pt[1] + dx / L * off];
    });
    p = q;
  }
  return p;
}

// 5.0: opts.dados = outros dados (o editor passa os que estão sendo editados); opts.base = prefixo dos caminhos
// das imagens (o editor fica em docs/, então '../')
export function buildBeachLife(scene, opts = {}) {
  const root = new THREE.Group();
  scene.add(root);
  let dados = opts.dados || PRAIA;
  const base = opts.base || '';
  const texCache = new Map(); // chave da arte → { mat, aspect }
  const live = [];
  let wait = 0, arena = 'copacabana';

  function arte(k) {
    const key = k.imagem ? 'img:' + k.imagem : `emo:${k.emoji}|${k.extra}|${k.tom}|${k.tomForca}`;
    let a = texCache.get(key);
    if (a) return a;
    a = { mat: null, aspect: 1 };
    if (k.imagem) {
      const t = new THREE.Texture();
      t.colorSpace = THREE.SRGBColorSpace;
      a.mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 });
      const img = new Image();
      img.onload = () => {
        t.image = img; t.needsUpdate = true; a.mat.opacity = a.matEsq.opacity = 1;
        a.aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        for (const c of live) if (c.a === a) escala(c);
      };
      img.src = base + k.imagem;
    } else {
      const t = new THREE.CanvasTexture(emojiCanvas(k));
      t.colorSpace = THREE.SRGBColorSpace;
      a.mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false });
    }
    // 5.0: sprite não espelha com escala negativa (o three.js usa só o tamanho da escala), então a arte
    // andando para a esquerda usa uma cópia da textura virada (mesma imagem, coordenadas invertidas)
    const te = a.mat.map.clone();
    te.repeat.set(-1, 1); te.offset.set(1, 0);
    a.matEsq = a.mat.clone(); a.matEsq.map = te;
    texCache.set(key, a);
    return a;
  }
  // tamanho e para onde olha: o lado direito do desenho é sempre a frente; andando da direita para a esquerda, a arte é espelhada
  function escala(c) {
    const k = c.k;
    c.s.material = c.vx < 0 ? c.a.matEsq : c.a.mat;
    c.s.scale.set(k.tamanho * c.a.aspect, k.tamanho, 1);
  }
  const rotasDe = k => {
    const r = k.rotas || {};
    return (arena === 'urca2' ? r.urca2 : r.padrao) || [];
  };
  const candidatos = () => Object.entries(dados.seres || {}).filter(([, k]) => k.ligado !== false && rotasDe(k).some(r => (r.pontos || []).length >= 2));

  // solta um ser (id) numa rota (índice; sem índice = sorteada); sem id = sorteia entre os que têm rota na arena
  function soltar(id, rotaIdx) {
    let k;
    if (id) k = dados.seres[id];
    else { const l = candidatos(); if (!l.length) return null; [id, k] = l[Math.floor(Math.random() * l.length)]; }
    if (!k) return null;
    const rotas = rotasDe(k).filter(r => (r.pontos || []).length >= 2);
    if (!rotas.length) return null;
    const rota = rotaIdx != null && rotasDe(k)[rotaIdx] ? rotasDe(k)[rotaIdx] : rotas[Math.floor(Math.random() * rotas.length)];
    const p = caminho(rota, rota.sentido !== 'ida' && Math.random() < 0.5);
    if (!p) return null;
    const a = arte(k);
    const s = new THREE.Sprite(a.mat);
    s.position.set(p[0][0], k.altura, p[0][1]);
    root.add(s);
    const c = { id, k, a, s, p, seg: 0, d: 0, t: 0, vx: p[1][0] - p[0][0] || -1 };
    escala(c);
    live.push(c);
    return c;
  }
  function limpar() { for (const c of live) root.remove(c.s); live.length = 0; }
  function reinicia() { const iv = dados.intervalo || {}; const f = iv.primeiro || [8, 18]; wait = f[0] + Math.random() * (f[1] - f[0]); }
  reinicia();

  const api = {
    root, soltar, limpar, live,
    auto: true, // false = só aparece quem for solto (prévia do editor)
    get arena() { return arena; },
    // 5.0: arena da partida (urca2 usa as rotas da Urca 2; as outras, as rotas padrão)
    setArena(id) { if (id !== arena) { arena = id || 'copacabana'; limpar(); } },
    // 5.0 editor: troca os dados (arte, tamanho, rotas) — quem está andando continua com a arte nova
    setDados(d) {
      dados = d;
      for (const c of live) {
        const k = d.seres[c.id];
        if (!k) { root.remove(c.s); c.morto = true; continue; }
        c.k = k; c.a = arte(k); c.s.material = c.a.mat; escala(c);
      }
      for (let i = live.length - 1; i >= 0; i--) if (live[i].morto) live.splice(i, 1);
    },
    update,
  };
  function update(dt, enabled = true) {
    root.visible = enabled;
    if (!enabled) return;
    if (api.auto) {
      wait -= dt;
      if (wait <= 0) { soltar(); const d = (dados.intervalo || {}).depois || [30, 60]; wait = d[0] + Math.random() * (d[1] - d[0]); }
    }
    for (let i = live.length - 1; i >= 0; i--) {
      const c = live[i];
      c.t += dt;
      let anda = c.k.velocidade * dt, fim = false;
      while (anda > 0) {
        const a = c.p[c.seg], b = c.p[c.seg + 1];
        if (!b) { fim = true; break; }
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (c.d + anda < L) { c.d += anda; anda = 0; }
        else { anda -= L - c.d; c.d = 0; c.seg++; }
      }
      const a = c.p[c.seg], b = c.p[c.seg + 1];
      if (fim || !b) { root.remove(c.s); live.splice(i, 1); continue; }
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = c.d / L;
      c.s.position.x = a[0] + (b[0] - a[0]) * u;
      c.s.position.z = a[1] + (b[1] - a[1]) * u;
      c.s.position.y = c.k.altura + Math.abs(Math.sin(c.t * 6)) * c.k.pulo;
      const vx = b[0] - a[0];
      if (Math.abs(vx) > 0.01 && Math.sign(vx) !== Math.sign(c.vx)) { c.vx = vx; escala(c); }
    }
  }
  return api;
}
