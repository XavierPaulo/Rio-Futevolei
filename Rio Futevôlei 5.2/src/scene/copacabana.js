import * as THREE from 'three';
import { COURT } from '../config.js';
import { buildAds } from './ads.js';
import { quandoArte } from '../art/artes.js'; // 5.0: paisagens enviadas no editor de artes
import { EVENTO } from '../aparelho.js'; // 5.2: o Modo Evento só monta Copacabana (menu e tutorial) e a Urca 2
import ARENAS from '../data/arenas.js'; // 5.0: peças das arenas mexidas no editor de arena
// 5.2: cores das cadeiras de praia quando arenas.js não tem o bloco cadeiras (6 lonas da paleta do jogo)
const CADEIRAS_PADRAO = { madeira: '#d9a066', creme: '#fbf6e8', listras: 7, cores: ['#ff5a3c', '#1d5cff', '#19c26b', '#ff5fa2', '#ffd21a', '#3dd5ff'] };

// Arena 1: Copacabana. Câmera no lado do calçadão, olhando para o mar:
// Morro do Leme e Pão de Açúcar à esquerda, Forte de Copacabana à direita.

const HORIZON = new THREE.Color('#cfefff');
// 5.0 Urca 2: linha da água do mar do lado da câmera (z, m)
const URCA2_SHORE = 8;
// 5.0 Urca 2 (desempenho): tamanho da areia e do mar da arena (m) — só um pouco além do que a câmera do jogo
// alcança (câmera em z ≈ 21, de frente para a montanha, até telas 3,5 × mais largas que altas).
//   areia      meia largura (x de -areia a +areia)
//   marLargura largura do mar (múltiplo de 5) · marFundo: da beira (z = URCA2_SHORE - 1) para o lado da câmera (múltiplo de 2,5)
// Ponto de restauração (900 m de areia e de mar, 70 m de fundo): pasta "Restauracao 5.0 - antes de reduzir a Urca 2 (2026-12-17)".
const URCA2_AREA = { areia: 150, marLargura: 120, marFundo: 35 };
// 5.0 Urca 2: a mureta do lado esquerdo (x da face da praia; do mar, z0, até o fundo, z1; altura da calçada)
const URCA2_MURO = { x: -17, z0: 40, z1: -88, alt: 1.3 };
// 5.0 Urca 2: o Morro da Urca (paredão de x0 a x1 em z; altura da crista = base + alto no pico, que fica em u = pico
// de 0 a 1 na largura; mataEsq = até onde a encosta da esquerda é só mata; inclina = quanto o paredão deita para trás;
// estacao = onde fica a estação do bondinho, contada a partir do pico) e o Pão de Açúcar (posição, raio da base,
// altura e inclinação do topo); barriga = quanto o cabo do bondinho cai no meio (m)
const URCA2_MORROS = {
  morro: { x0: -170, x1: 190, z: -140, base: 16, alto: 30, pico: 0.47, largPico: 0.12, mataEsq: 0.3, inclina: 0.35, estacao: 0 },
  pao: { x: -80, z: -260, raio: 22, altura: 70, inclina: 4 },
  barriga: 5,
};

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// 5.0 Artes: textura desenhada por código que vira a imagem enviada no editor de artes (cenarios/arena/*),
// quando houver; sem imagem, fica a de sempre
function arteTex(codigo, w, h, draw, repeat) {
  const t = canvasTex(w, h, draw, repeat);
  quandoArte(codigo, img => {
    const c = t.image, g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    t.needsUpdate = true;
  });
  return t;
}

function toonGradient() {
  const t = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

// ruído determinístico barato
function hash(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise3(x, y, z) {
  return Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(y * 2.3 + x * 1.1) * 0.3 + Math.sin(z * 3.1 + y * 0.7) * 0.2;
}

export function buildCopacabana(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const grad = toonGradient();
  const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
  const updaters = [];
  // Objetos altos que podem ficar entre a câmera e a quadra (somem enquanto taparem a visão).
  const occluders = [];
  updaters.push((t, camera) => {
    if (!camera) return;
    const cx = camera.position.x, cz = camera.position.z, len = Math.hypot(cx, cz) || 1;
    for (const o of occluders) {
      const along = (o.x * cx + o.z * cz) / len;             // distância a partir do centro, rumo à câmera
      const off = Math.abs(o.x * cz - o.z * cx) / len;       // distância da linha câmera → centro da quadra
      o.obj.visible = !o.obj.userData.escondido && !(along > 2 && along < len + 2 && off < o.r); // 5.0: escondido = removido ou atrás da mureta
    }
  });

  // ---------- céu, névoa, luz ----------
  // Céu em cúpula (cor pela altura no céu, não pela posição na tela): fica certo em
  // qualquer ângulo de câmera, com o horizonte sempre claro onde a névoa termina.
  scene.background = null;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHorizon: { value: HORIZON.clone() }, uMid: { value: new THREE.Color('#7cc6ff') }, uTop: { value: new THREE.Color('#2f8fff') } },
    vertexShader: /* glsl */`
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uHorizon, uMid, uTop;
      varying vec3 vWorld;
      void main() {
        vec3 d = normalize(vWorld - cameraPosition);
        float e = degrees(asin(clamp(d.y, -1.0, 1.0)));   // elevação no céu (graus)
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 4.0, e));
        col = mix(col, uTop, smoothstep(3.0, 16.0, e));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  root.add(sky);
  updaters.push((t, camera) => { if (camera) sky.position.copy(camera.position); });
  scene.fog = new THREE.Fog(HORIZON, 90, 420);
  scene.add(new THREE.HemisphereLight('#d6f0ff', '#f5c98a', 1.6));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.2);
  sun.position.set(-30, 60, 25);
  scene.add(sun);

  // ---------- areia ----------
  const sandTex = arteTex('cenarios/arena/areia', 256, 256, (g, w, h) => {
    g.fillStyle = '#f3d9a4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = Math.random();
      g.fillStyle = v < 0.5 ? 'rgba(190,140,80,0.22)' : v < 0.85 ? 'rgba(255,255,255,0.35)' : 'rgba(120,90,60,0.25)';
      g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
    }
  }, [137, 14]);
  // a praia segue até sumir na névoa (a câmera "por trás" olha ao longo da orla)
  // 5.0 Urca 2: a mesma areia virada (mar do lado da câmera, em z > 0) — profundidade, centro em z, linha onde
  // a areia começa a descer para o mar e faixa de areia molhada
  // 5.0 (desempenho): meia (opcional) = só o pedaço do meio, até ±meia m em x, com os mesmos vértices e a mesma
  // textura da areia inteira de 900 m (fica igual na tela, com menos vértices)
  function sandMesh({ depth = 76, cz = 18, flip = false, meia = 0 } = {}) {
    const m = meia ? Math.min(170, Math.ceil(meia * 340 / 900)) : 170; // colunas de cada lado do meio
    const sandGeo = new THREE.PlaneGeometry(900 * m / 170, depth, m * 2, Math.round(depth * 40 / 76));
    if (m < 170) { const uv = sandGeo.attributes.uv, ps = sandGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setX(i, (ps.getX(i) + 450) / 900); }
    sandGeo.rotateX(-Math.PI / 2);
    sandGeo.translate(0, 0, cz);
    const pos = sandGeo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      let y = 0;
      const inCourt = Math.abs(x) < 11 && z > -7 && z < 7;
      if (!inCourt) y += (noise3(x * 0.15, 0, z * 0.2) * 0.08 + hash(x, 0, z) * 0.03);
      if (!flip && z < -12) y -= ((-12 - z) / 6) * 0.4;
      if (flip && z > URCA2_SHORE - 1.8) y -= ((z - URCA2_SHORE + 1.8) / 6) * 0.4;
      pos.setY(i, y);
      const wet = flip ? THREE.MathUtils.smoothstep(z, URCA2_SHORE - 2.6, URCA2_SHORE + 1) : THREE.MathUtils.smoothstep(-z, 11, 16);
      const k = 1 - wet * 0.28;
      col[i * 3] = k; col[i * 3 + 1] = k * (1 - wet * 0.04); col[i * 3 + 2] = k * (1 - wet * 0.02);
    }
    sandGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    sandGeo.computeVertexNormals();
    return new THREE.Mesh(sandGeo, toon('#ffffff', { map: sandTex, vertexColors: true }));
  }
  const sandMain = sandMesh();
  root.add(sandMain);

  // ---------- mar: ondas de Gerstner chegando na praia, reflexos suaves ----------
  // Seis trens de onda vindos do mar aberto (direção +z, rumo à areia), do swell longo às
  // marolas curtas. Os três maiores deslocam a malha (cristas mais pontudas, vales largos, como
  // ondas de verdade); todos entram na normal calculada por pixel, que dá o brilho e o reflexo.
  const WAVES = /* glsl */`
    // direção (x, z), comprimento de onda (m), altura (m)
    const vec4 W0 = vec4( 0.10, 1.00, 24.0, 0.30);
    const vec4 W1 = vec4(-0.32, 0.95, 15.0, 0.17);
    const vec4 W2 = vec4( 0.42, 0.91,  9.5, 0.08);
    const vec4 W3 = vec4(-0.60, 0.80,  5.5, 0.040);
    const vec4 W4 = vec4( 0.78, 0.62,  3.3, 0.020);
    const vec4 W5 = vec4(-0.18, 0.98,  2.2, 0.010);
    // amplitude cresce do raso para o fundo e some longe da câmera (sem cintilar no horizonte)
    float waveEnv(vec3 q, vec3 wp) {
      float shore = clamp((-q.z - 14.0) / 18.0, 0.18, 1.0);
      float dist = length(wp.xz - cameraPosition.xz);
      return shore * (1.0 - 0.75 * smoothstep(110.0, 380.0, dist));
    }
    void wave(vec4 w, vec2 p, float t, float amp, inout float h, inout vec2 grad) {
      vec2 d = normalize(w.xy);
      float k = 6.2831853 / w.z;
      float om = sqrt(9.8 * k) * 0.75;
      float th = k * dot(d, p) - om * t;
      h += amp * w.w * cos(th);
      grad += -amp * w.w * k * d * sin(th);
    }
  `;
  // zs, zo: a água é calculada em z' = zs·z + zo (zs = -1 vira o mar: na Urca 2 ele fica do lado da câmera)
  const seaMaterial = (zs = 1, zo = 0) => new THREE.ShaderMaterial({
    uniforms: {
      uZs: { value: zs }, uZo: { value: zo },
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color('#33cfc1') },
      uDeep: { value: new THREE.Color('#1468c2') },
      uSky: { value: new THREE.Color('#8fcfff') },
      uHorizon: { value: HORIZON.clone() },
      uSun: { value: new THREE.Vector3(-30, 60, 25).normalize() },
    },
    vertexShader: /* glsl */`
      uniform float uTime, uZs, uZo;
      varying vec3 vWorld;
      varying float vH;
      ${WAVES}
      // Gerstner: a superfície anda um pouco na direção da onda perto da crista
      vec3 gerstner(vec4 w, vec2 p, float t, float amp) {
        vec2 d = normalize(w.xy);
        float k = 6.2831853 / w.z;
        float om = sqrt(9.8 * k) * 0.75;
        float th = k * dot(d, p) - om * t;
        float q = 0.55;
        return vec3(-q * amp * w.w * d.x * sin(th), amp * w.w * cos(th), -q * amp * w.w * d.y * sin(th));
      }
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec3 q = vec3(wp.x, wp.y, uZs * wp.z + uZo);
        float env = waveEnv(q, wp.xyz);
        vec3 g = gerstner(W0, q.xz, uTime, env) + gerstner(W1, q.xz, uTime, env) + gerstner(W2, q.xz, uTime, env);
        g.z *= uZs;
        wp.xyz += g;
        vH = g.y;
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uZs, uZo;
      uniform vec3 uShallow, uDeep, uSky, uHorizon, uSun;
      varying vec3 vWorld;
      varying float vH;
      ${WAVES}
      void main() {
        vec3 q = vec3(vWorld.x, vWorld.y, uZs * vWorld.z + uZo);
        float env = waveEnv(q, vWorld);
        float dist = length(vWorld.xz - cameraPosition.xz);
        // ondas curtas só de perto (de longe viram ruído)
        float near = 1.0 - smoothstep(30.0, 110.0, dist);
        float h = 0.0; vec2 grad = vec2(0.0);
        wave(W0, q.xz, uTime, env, h, grad);
        wave(W1, q.xz, uTime, env, h, grad);
        wave(W2, q.xz, uTime, env, h, grad);
        wave(W3, q.xz, uTime, env * near, h, grad);
        wave(W4, q.xz, uTime, env * near, h, grad);
        wave(W5, q.xz, uTime, env * near, h, grad);
        vec3 n = normalize(vec3(-grad.x, 1.0, -grad.y * uZs));
        vec3 v = normalize(cameraPosition - vWorld);

        // cor da água: rasa (verde-água) perto da areia, funda (azul) longe; crista mais clara
        float d = -q.z - 15.0;
        float far = clamp(d / 80.0, 0.0, 1.0);
        vec3 water = mix(uShallow, uDeep, pow(far, 0.55));
        water += vec3(0.05, 0.10, 0.08) * smoothstep(0.0, 0.35, vH);
        water *= 0.9 + 0.1 * n.y;

        // reflexo do céu pelo ângulo de visão (Fresnel), suave
        float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 sky = mix(uHorizon, uSky, clamp(reflect(-v, n).y * 2.5, 0.0, 1.0));
        vec3 col = mix(water, sky, 0.12 + 0.45 * fres);

        // brilho do sol: largo e fraco (sem pontos estourados)
        vec3 r = reflect(-uSun, n);
        float s = max(dot(r, v), 0.0);
        col += vec3(1.0, 0.97, 0.88) * (pow(s, 60.0) * 0.18 + pow(s, 8.0) * 0.05) * (1.0 - far * 0.5);

        // espuma: carneirinhos nas cristas maiores e arrebentação irregular perto da areia
        float caps = smoothstep(0.28, 0.42, vH) * (0.55 + 0.45 * sin(q.x * 0.35 + uTime * 0.6)) * (1.0 - far);
        float wob = sin(vWorld.x * 0.07 + uTime * 0.25) * 1.6 + sin(vWorld.x * 0.23 - uTime * 0.4) * 0.6;
        float bands = smoothstep(0.72, 1.0, sin(d * 0.55 - uTime * 1.35 + wob)) * (1.0 - smoothstep(1.5, 12.0, d));
        float froth = (1.0 - smoothstep(0.0, 1.6, d + 0.4 * sin(vWorld.x * 0.3 + uTime))) * 0.8;
        col = mix(col, vec3(0.97, 0.99, 1.0), clamp(caps * 0.35 + bands * 0.55 + froth, 0.0, 0.9));

        col = mix(col, uHorizon, smoothstep(90.0, 420.0, dist));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const seaMat = seaMaterial();
  // malha mais fina (2,5 m) para as ondas longas desenharem a silhueta sem serrilhar
  const seaGeo = new THREE.PlaneGeometry(900, 460, 360, 184);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.position.set(0, -0.12, -14 - 230);
  root.add(sea);
  updaters.push(t => { seaMat.uniforms.uTime.value = t; });

  // espuma na beira
  const foamTex = arteTex('cenarios/arena/espuma', 512, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.45 + Math.sin(x * 0.09) * 10 + Math.sin(x * 0.23) * 5);
    g.lineTo(w, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 80; i++) { g.beginPath(); g.arc(Math.random() * w, h * 0.3 + Math.random() * h * 0.25, 2 + Math.random() * 3, 0, 7); g.fill(); }
  }, [59, 1]);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(900, 3.2), new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, fog: true }));
  foam.rotation.x = -Math.PI / 2;
  root.add(foam);
  updaters.push(t => {
    const w = Math.sin(t * 0.7);
    foam.position.set(0, -0.2 + w * 0.05, -15.2 + w * 1.4);
    foam.material.opacity = 0.55 + 0.35 * Math.max(0, w);
    foamTex.offset.x = t * 0.004;
  });

  // ---------- morros ----------
  // paint (5.0 Urca 2, opcional): (altura 0–1, normal, sorteio) → cor da face no lugar da regra de sempre (ou null)
  function mountain({ x, z, sx, sy, sz, seed, green = '#3f9c4c', rock = '#8f8a8c', rocky = 0.3, detail = 4, parent = root, paint = null }) {
    const geo = new THREE.IcosahedronGeometry(1, detail).toNonIndexed();
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cg = new THREE.Color(green), cr = new THREE.Color(rock), cs = new THREE.Color('#d9c08a');
    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const n = noise3(vx * 2 + seed, vy * 2, vz * 2 - seed) * 0.12 + hash(Math.round(vx * 9), Math.round(vy * 9), seed) * 0.05;
      vx *= 1 + n; vy *= 1 + n; vz *= 1 + n;
      vy = Math.max(vy, -0.05);
      pos.setXYZ(i, vx, vy, vz);
    }
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i += 3) {
      const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const steep = 1 - Math.abs(nrm.getY(i));
      let c = cg.clone();
      const r = hash(i, seed, 3);
      if (steep > 0.55 + (1 - rocky) * 0.3 || r < rocky * 0.35) c = cr.clone().multiplyScalar(0.9 + r * 0.2);
      if (paint) { const pc = paint(cy, nrm.getX(i), nrm.getY(i), nrm.getZ(i), r); if (pc) c = new THREE.Color(pc); }
      if (cy < 0.06) c = cs.clone();
      c.multiplyScalar(0.92 + hash(i, 1, seed) * 0.16);
      for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const m = new THREE.Mesh(geo, toon('#ffffff', { vertexColors: true, flatShading: true }));
    m.scale.set(sx, sy, sz);
    m.position.set(x, -0.3, z);
    parent.add(m);
    return m;
  }
  // Enquadramento: Pão de Açúcar à esquerda e Dois Irmãos à direita, fora da área do placar.
  // 4.0: a paisagem de fundo é a do bairro da partida (setHood); cada bairro é um grupo
  const marks = {};
  const group = id => { const g = new THREE.Group(); g.visible = false; root.add(g); marks[id] = g; return g; };
  const box = (parent, w, h, d, color, x, z, y = h / 2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color)); m.position.set(x, y, z); parent.add(m); return m; };
  const wire = (parent, a, b) => parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), new THREE.LineBasicMaterial({ color: '#333333' })));
  // 5.0 Editor de arena (docs/editor-arena.html, dados em src/data/arenas.js): cada peça do cenário fica num grupo
  // com o pivô no meio dela (embrulha), registrada com nome (registraPeca), para ser movida, girada, mudada de
  // tamanho ou removida; FABRICAS fazem as peças que dá para acrescentar. A quadra não entra.
  const PECAS = {};     // arena → { id → { id, nome, obj, grupo, fixo, compartilhada, novo, tipo, base } }
  const FABRICAS = {};  // tipo → { nome, fazer() → grupo novo dentro da arena }
  let refazCabo = () => {};
  function embrulha(parent, objs) {
    const inner = new THREE.Group(), outer = new THREE.Group();
    for (const o of objs) inner.add(o);
    inner.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(inner).getCenter(new THREE.Vector3());
    if (!isFinite(c.x) || !isFinite(c.z)) c.set(0, 0, 0);
    inner.position.set(-c.x, 0, -c.z); outer.position.set(c.x, 0, c.z);
    outer.add(inner); parent.add(outer);
    if (objs.some(o => o.userData.chao)) outer.userData.chao = true; // fica mesmo com a paisagem enviada no editor de artes
    return outer;
  }
  function registraPeca(arena, id, nome, obj, { grupo = '', fixo = false, compartilhada = false, novo = false, tipo = null } = {}) {
    (PECAS[arena] ||= {})[id] = { id, nome, obj, grupo, fixo, compartilhada, novo, tipo,
      base: { x: obj.position.x, y: obj.position.y, z: obj.position.z, giro: obj.rotation.y * 180 / Math.PI, escala: obj.scale.x } };
    obj.userData.peca = id;
    return obj;
  }
  const sail = (parent, x, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 3), toon('#ffffff')); m.position.set(x, 2, z); parent.add(m); };

  // Copacabana: Morro do Leme e Pão de Açúcar à esquerda, Forte e Dois Irmãos à direita
  let p = group('copacabana');
  mountain({ x: -100, z: -112, sx: 34, sy: 12, sz: 24, seed: 1, rocky: 0.35, parent: p });          // Morro do Leme
  mountain({ x: -152, z: -262, sx: 17, sy: 30, sz: 18, seed: 2, rocky: 0.95, rock: '#a79a98', detail: 3, parent: p }); // Pão de Açúcar
  mountain({ x: -126, z: -250, sx: 20, sy: 14, sz: 18, seed: 3, rocky: 0.4, parent: p });          // Morro da Urca
  mountain({ x: 96, z: -118, sx: 30, sy: 10, sz: 22, seed: 4, rocky: 0.5, parent: p });            // Forte / Arpoador
  mountain({ x: 150, z: -262, sx: 24, sy: 30, sz: 22, seed: 5, rocky: 0.3, parent: p });           // Dois Irmãos
  mountain({ x: 176, z: -268, sx: 20, sy: 26, sz: 20, seed: 9, rocky: 0.3, parent: p });
  mountain({ x: -40, z: -210, sx: 12, sy: 9, sz: 10, seed: 6, rocky: 0.5, parent: p });            // Cotunduba
  mountain({ x: 40, z: -300, sx: 16, sy: 10, sz: 12, seed: 7, rocky: 0.6, parent: p });            // Cagarras
  mountain({ x: 64, z: -290, sx: 9, sy: 6, sz: 8, seed: 8, rocky: 0.6, parent: p });
  box(p, 14, 5, 8, '#f2efe6', 70, -112, 2); // forte (bloco branco na ponta)

  // <completo>
  if (!EVENTO) { // 5.2: os bairros do Modo História e da escolha de arena (fora do pacote do Evento)
  // Urca: Pão de Açúcar e Morro da Urca bem de frente, com o bondinho
  p = group('urca');
  mountain({ x: -40, z: -170, sx: 22, sy: 46, sz: 22, seed: 12, rocky: 0.95, rock: '#a79a98', detail: 3, parent: p });
  mountain({ x: 20, z: -160, sx: 34, sy: 22, sz: 26, seed: 13, rocky: 0.4, parent: p });
  wire(p, [-40, 44, -170], [20, 21, -160]);
  mountain({ x: 120, z: -240, sx: 30, sy: 14, sz: 20, seed: 14, rocky: 0.4, parent: p }); // Niterói ao fundo
  }
  // </completo>

  // 5.0 Urca 2 (no jogo, "Urca"; Modo Evento): a única arena vista do mar para a montanha. O mar fica do lado
  // da câmera (em primeiro plano), a quadra com as placas como sempre e, atrás da areia, o Cassino da Urca,
  // com o Morro da Urca (mata e paredão de pedra) e o Pão de Açúcar por cima, ligados pelo bondinho.
  group('urca2'); // montada mais abaixo (buildUrca2), depois da rede da quadra

  // <completo>
  if (!EVENTO) {
  // Barra da Tijuca: prédios dos condomínios nas pontas e as Ilhas Tijucas no mar
  p = group('barra');
  for (let i = 0; i < 6; i++) { box(p, 9, 30 + (i * 11) % 28, 8, i % 2 ? '#d9e6ef' : '#eef0f4', -95 + i * 10, -135 - (i % 2) * 14); box(p, 9, 28 + (i * 13) % 30, 8, i % 2 ? '#eef0f4' : '#cfdbe6', 42 + i * 10, -135 - (i % 2) * 14); }
  mountain({ x: -20, z: -200, sx: 14, sy: 9, sz: 12, seed: 15, rocky: 0.5, parent: p });
  mountain({ x: 10, z: -215, sx: 9, sy: 6, sz: 8, seed: 16, rocky: 0.5, parent: p });
  mountain({ x: -160, z: -300, sx: 30, sy: 34, sz: 24, seed: 17, rocky: 0.6, parent: p }); // Pedra da Gávea ao longe

  // Leme: a Pedra do Leme grandona à esquerda
  p = group('leme');
  mountain({ x: -70, z: -95, sx: 40, sy: 26, sz: 30, seed: 18, rocky: 0.7, parent: p });
  mountain({ x: 150, z: -262, sx: 24, sy: 30, sz: 22, seed: 5, rocky: 0.3, parent: p });

  // Ipanema (Posto 9) e Leblon (Posto 12): Morro Dois Irmãos à direita (mais perto no Leblon)
  p = group('ipanema');
  mountain({ x: 100, z: -220, sx: 22, sy: 40, sz: 20, seed: 19, rocky: 0.35, parent: p });
  mountain({ x: 128, z: -228, sx: 18, sy: 34, sz: 18, seed: 20, rocky: 0.35, parent: p });
  mountain({ x: -110, z: -120, sx: 26, sy: 10, sz: 20, seed: 21, rocky: 0.6, parent: p }); // Arpoador
  mountain({ x: 20, z: -300, sx: 16, sy: 10, sz: 12, seed: 7, rocky: 0.6, parent: p });     // Cagarras
  p = group('leblon');
  mountain({ x: 70, z: -160, sx: 26, sy: 50, sz: 22, seed: 22, rocky: 0.35, parent: p });
  mountain({ x: 102, z: -168, sx: 22, sy: 42, sz: 20, seed: 23, rocky: 0.35, parent: p });
  for (let i = 0; i < 5; i++) box(p, 10, 22 + (i % 3) * 6, 9, i % 2 ? '#efe9dd' : '#e2ddd2', -170 + i * 12, -70);

  // Botafogo: a enseada com o Pão de Açúcar no meio e veleiros
  p = group('botafogo');
  mountain({ x: 10, z: -230, sx: 22, sy: 44, sz: 22, seed: 24, rocky: 0.95, rock: '#a79a98', detail: 3, parent: p });
  mountain({ x: 60, z: -220, sx: 30, sy: 20, sz: 24, seed: 25, rocky: 0.4, parent: p });
  wire(p, [10, 42, -230], [60, 19, -220]);
  for (let i = 0; i < 6; i++) sail(p, -60 + i * 22, -70 - (i % 3) * 18);

  // São Conrado: a Pedra da Gávea (topo achatado) e asas-deltas no céu
  p = group('saoConrado');
  mountain({ x: -70, z: -220, sx: 46, sy: 52, sz: 34, seed: 26, rocky: 0.85, rock: '#9d958c', detail: 3, parent: p });
  mountain({ x: -20, z: -200, sx: 30, sy: 26, sz: 24, seed: 27, rocky: 0.3, parent: p }); // Pedra Bonita
  for (const [x, y, z, c] of [[-10, 40, -120, '#ff5a3c'], [30, 32, -100, '#1d5cff'], [60, 46, -150, '#ffd21a']]) {
    const w = new THREE.Mesh(new THREE.ConeGeometry(3, 1.2, 3), toon(c)); w.rotation.z = Math.PI / 2; w.position.set(x, y, z); p.add(w);
  }

  // Recreio: a Pedra do Pontal pertinho da areia
  p = group('recreio');
  mountain({ x: -40, z: -60, sx: 16, sy: 13, sz: 14, seed: 28, rocky: 0.7, parent: p });
  mountain({ x: 120, z: -260, sx: 40, sy: 22, sz: 26, seed: 29, rocky: 0.3, parent: p });

  // Jacarepaguá: CT privado no meio das montanhas (sem mar)
  p = group('jacarepagua');
  for (let i = 0; i < 7; i++) mountain({ x: -210 + i * 70, z: -170 - (i % 2) * 40, sx: 50 + (i % 3) * 10, sy: 30 + (i % 3) * 12, sz: 30, seed: 30 + i, rocky: 0.2, parent: p });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(900, 460), toon('#7fae6a'));
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.05, -244); grass.userData.chao = true; p.add(grass);
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(80, 4), new THREE.MeshBasicMaterial({ map: arteTex('cenarios/arena/alambrado', 256, 64, (g, W, H) => {
    g.strokeStyle = '#4a4a4a'; g.lineWidth = 2;
    for (let x = -H; x < W + H; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.moveTo(x + H, 0); g.lineTo(x, H); g.stroke(); }
    g.fillStyle = '#2a6a3a'; g.fillRect(0, 0, W, 5);
  }), transparent: true, side: THREE.DoubleSide }));
  fence.position.set(0, 2, -15); fence.userData.chao = true; p.add(fence);
  for (let i = 0; i < 5; i++) box(p, 14, 8 + (i % 2) * 6, 10, i % 2 ? '#f2e3c9' : '#e6e0d4', -120 + i * 60, -60);

  // Flamengo: o Aterro (verde) com o Pão de Açúcar à direita
  p = group('flamengo');
  mountain({ x: 90, z: -250, sx: 20, sy: 40, sz: 20, seed: 40, rocky: 0.95, rock: '#a79a98', detail: 3, parent: p });
  mountain({ x: 135, z: -245, sx: 28, sy: 18, sz: 22, seed: 41, rocky: 0.4, parent: p });
  for (let i = 0; i < 6; i++) box(p, 12, 26 + (i % 3) * 8, 10, i % 2 ? '#e8e2d6' : '#d9d4c8', -190 + i * 14, -90);
  mountain({ x: -60, z: -280, sx: 40, sy: 16, sz: 26, seed: 42, rocky: 0.3, parent: p }); // Niterói

  // Ilha do Governador: a baía, ilhas baixas, navios e a ponte Rio-Niterói
  p = group('ilha');
  for (let i = 0; i < 5; i++) mountain({ x: -120 + i * 60, z: -150 - (i % 2) * 50, sx: 18 + i * 3, sy: 6 + (i % 2) * 3, sz: 14, seed: 50 + i, rocky: 0.3, parent: p });
  box(p, 420, 1.5, 3, '#cfcfcf', 30, -320, 12);
  for (let i = 0; i < 12; i++) box(p, 1.5, 12, 2, '#bdbdbd', -170 + i * 36, -320, 6);
  box(p, 16, 5, 4, '#e8281f', -40, -110, 2); box(p, 12, 4, 3.5, '#1d5cff', 50, -130, 2);
  }
  // </completo>

  function buildUrca2(p) {
    // 5.0 Editor de arena: o que fn() põe na arena vira uma peça com nome; fab() = peça que dá para acrescentar
    const peca = (id, nome, grupo, fn) => { const n0 = p.children.length; const r = fn(); registraPeca('urca2', id, nome, embrulha(p, p.children.slice(n0)), { grupo }); return r; };
    const fab = (tipo, nome, fn) => { FABRICAS[tipo] = { nome, fazer: () => { const n0 = p.children.length; fn(); return embrulha(p, p.children.slice(n0)); } }; };
    const chao = m => { m.userData.chao = true; p.add(m); return m; }; // fica mesmo com a paisagem enviada no editor de artes
    // areia virada (desce para o mar em z > URCA2_SHORE) e o mar com a espuma, do lado da câmera
    // 5.0 (desempenho): a areia e o mar daqui só vão até onde a câmera do jogo alcança (URCA2_AREA), com a
    // mesma malha de antes (a tela fica igual; antes eram 900 m de largura e 70 m de mar)
    chao(sandMesh({ depth: 110, cz: -41, flip: true, meia: URCA2_AREA.areia }));
    const sea2Mat = seaMaterial(-1, URCA2_SHORE - 15);
    const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(URCA2_AREA.marLargura, URCA2_AREA.marFundo, URCA2_AREA.marLargura / 2.5, URCA2_AREA.marFundo / 2.5).rotateX(-Math.PI / 2), sea2Mat);
    sea2.position.set(0, -0.12, URCA2_SHORE - 1 + URCA2_AREA.marFundo / 2);
    chao(sea2);
    const foam2 = new THREE.Mesh(new THREE.PlaneGeometry(900, 3.2), new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, fog: true }));
    foam2.rotation.set(-Math.PI / 2, 0, Math.PI);
    chao(foam2);
    updaters.push(t => {
      if (!p.visible) return;
      sea2Mat.uniforms.uTime.value = t;
      const w = Math.sin(t * 0.7);
      foam2.position.set(0, -0.2 + w * 0.05, URCA2_SHORE + 0.2 - w * 1.4);
      foam2.material.opacity = 0.55 + 0.35 * Math.max(0, w);
    });
    // chão atrás da praia: a rua (Av. São Sebastião) e a mata no pé do morro
    const plano = (w, d, color, x, z, y = 0.03) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return chao(m); };
    plano(900, 14, '#9a9a94', 0, -101);
    plano(1400, 600, '#4f8a45', 0, -408, 0.02);

    // ---- Cassino da Urca: três partes (esquerda, meio mais à frente na areia, direita), faixa bege com grades embaixo ----
    // trio: janelões em trios (estreita · larga · estreita), nas alas · dupla: uma janela longa dividida em duas
    // (a parte de cima menor), no meio. parte: sufixo do código da arte no editor de artes
    const fachada = (w, h, { andares = 1, grupos, parte = '', tipo = 'trio' }) => arteTex(`cenarios/arena/urca2-fachada${parte}`, Math.round(w * 16), Math.round(h * 16), (g, W, H) => {
      const m = W / w; // px por metro
      g.fillStyle = '#f3ecdc'; g.fillRect(0, 0, W, H);
      // cornija e frisos
      g.fillStyle = '#e4dccb'; g.fillRect(0, 0, W, 0.7 * m);
      g.fillStyle = '#cfc6b3'; g.fillRect(0, 0.7 * m, W, 0.12 * m);
      // faixa bege de baixo com as grades escuras
      const bh = 1.7 * m;
      g.fillStyle = '#e3d3ad'; g.fillRect(0, H - bh, W, bh);
      g.fillStyle = '#d2c197'; g.fillRect(0, H - bh, W, 0.1 * m);
      // trios de janelas (estreita · larga · estreita) e uma grade embaixo de cada janela
      const passo = W / grupos;
      for (let i = 0; i < grupos; i++) {
        const cx = passo * (i + 0.5);
        const topo = 1.6 * m, base = H - bh - 0.9 * m;
        const jan = (x, larg) => {
          g.fillStyle = '#7d8288'; g.fillRect(x - 0.12 * m, topo - 0.12 * m, larg + 0.24 * m, base - topo + 0.24 * m);
          const vid = g.createLinearGradient(0, topo, 0, base);
          vid.addColorStop(0, '#d7e3e8'); vid.addColorStop(1, '#9fb2bc');
          g.fillStyle = vid; g.fillRect(x, topo, larg, base - topo);
          g.fillStyle = 'rgba(80,86,92,0.85)';
          for (let a = 1; a < andares * 2 + 1; a++) g.fillRect(x, topo + (base - topo) * a / (andares * 2 + 1), larg, 0.08 * m);
        };
        if (tipo === 'dupla') { // 5.0: janela do meio — longa, dividida em duas, a parte de baixo maior
          const lw = 1.3 * m, x = cx - lw / 2, corte = topo + (base - topo) * 0.36;
          g.fillStyle = '#f7f3ea'; g.fillRect(x - 0.22 * m, topo - 0.22 * m, lw + 0.44 * m, base - topo + 0.44 * m); // moldura clara
          for (const [y0, y1] of [[topo, corte - 0.09 * m], [corte + 0.09 * m, base]]) {
            g.fillStyle = '#6f757c'; g.fillRect(x, y0, lw, y1 - y0);
            const vid = g.createLinearGradient(0, y0, 0, y1);
            vid.addColorStop(0, '#c9d6dc'); vid.addColorStop(1, '#8ea3ae');
            g.fillStyle = vid; g.fillRect(x + 0.1 * m, y0 + 0.1 * m, lw - 0.2 * m, y1 - y0 - 0.2 * m);
          }
        } else { jan(cx - 1.7 * m, 0.55 * m); jan(cx - 0.6 * m, 1.2 * m); jan(cx + 1.15 * m, 0.55 * m); }
        g.fillStyle = '#3b3e44';
        g.fillRect(cx - 0.75 * m, H - bh + 0.45 * m, 1.5 * m, 0.75 * m);
        g.fillStyle = 'rgba(255,255,255,0.25)';
        for (let k = 0; k < 4; k++) g.fillRect(cx - 0.7 * m, H - bh + (0.52 + k * 0.17) * m, 1.4 * m, 0.05 * m);
      }
    });
    const parede = toon('#efe7d5');
    const bloco = (x0, x1, h, zf, d, tex) => {
      const w = x1 - x0;
      const frente = toon('#ffffff', { map: tex });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [parede, parede, toon('#ddd5c4'), parede, frente, parede]);
      m.position.set((x0 + x1) / 2, h / 2, zf - d / 2);
      p.add(m);
      return m;
    };
    // 5.0: como o de verdade — ala esquerda com 4 trios, meio (mais à frente, na areia) com 6 janelas longas e
    // ala direita, menor, com 3 trios; o prédio fica mais para a direita da quadra
    const CZ = -80; // frente das alas
    const CASS = { x0: -14, x1: 12, x2: 42, x3: 62, meio: 4 }; // limites das três partes (x) e quanto o meio avança (m)
    peca('cassino', 'Cassino da Urca', 'Prédios', () => {
    bloco(CASS.x0, CASS.x1, 8.6, CZ, 16, fachada(CASS.x1 - CASS.x0, 8.6, { grupos: 4 }));                          // ala esquerda
    bloco(CASS.x1, CASS.x2, 9.6, CZ + CASS.meio, 20, fachada(CASS.x2 - CASS.x1, 9.6, { grupos: 6, parte: '-meio', tipo: 'dupla' })); // meio
    bloco(CASS.x2, CASS.x3, 8.6, CZ, 16, fachada(CASS.x3 - CASS.x2, 8.6, { grupos: 3, parte: '-direita' }));       // ala direita
    // gaiola de tela escura no terraço da ala esquerda (quadra do terraço)
    const tela = arteTex('cenarios/arena/urca2-tela', 512, 96, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      g.strokeStyle = 'rgba(40,44,50,0.55)'; g.lineWidth = 1;
      for (let x = 0; x <= W; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y <= H; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = '#4a4f57';
      for (let x = 0; x <= W; x += W / 8) g.fillRect(Math.min(x, W - 4), 0, 4, H);
      g.fillRect(0, 0, W, 4); g.fillRect(0, H - 4, W, 4);
    });
    const gaiola = new THREE.Mesh(new THREE.BoxGeometry(CASS.x1 - CASS.x0 - 3, 3.4, 12), new THREE.MeshBasicMaterial({ map: tela, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    gaiola.position.set((CASS.x0 + CASS.x1) / 2, 8.6 + 1.7, CZ - 7);
    p.add(gaiola);
    // terraços do meio e da ala direita: guarda-corpo de vidro e as duas "velas" brancas
    const vidroMat = new THREE.MeshBasicMaterial({ color: '#bfe3f2', transparent: true, opacity: 0.45, depthWrite: false, fog: true });
    const vidro = new THREE.Mesh(new THREE.BoxGeometry(CASS.x2 - CASS.x1, 1.2, 18), vidroMat);
    vidro.position.set((CASS.x1 + CASS.x2) / 2, 9.6 + 0.6, CZ + CASS.meio - 10);
    p.add(vidro);
    const vidro2 = new THREE.Mesh(new THREE.BoxGeometry(CASS.x3 - CASS.x2, 1.2, 14), vidroMat);
    vidro2.position.set((CASS.x2 + CASS.x3) / 2, 8.6 + 0.6, CZ - 8);
    p.add(vidro2);
    for (const x of [CASS.x2 + 6, CASS.x2 + 13]) {
      const vela = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 3), toon('#ffffff'));
      vela.scale.z = 0.25; vela.position.set(x, 10.2, CZ - 1.5); p.add(vela);
    }
    // no terraço do meio, as três coberturas brancas em pirâmide
    for (let i = 0; i < 3; i++) {
      const x = CASS.x1 + (CASS.x2 - CASS.x1) * (i + 1) / 4;
      box(p, 6, 1.6, 6, '#f6f3ec', x, CZ + CASS.meio - 10, 9.6 + 0.8);
      const tenda = new THREE.Mesh(new THREE.ConeGeometry(4.4, 1.8, 4), toon('#ffffff'));
      tenda.rotation.y = Math.PI / 4; tenda.position.set(x, 9.6 + 1.6 + 0.9, CZ + CASS.meio - 10); p.add(tenda);
    }
    });
    // refletores na frente do prédio
    const refletor = (x, z = CZ + 2.2) => {
      box(p, 0.25, 9, 0.25, '#9ea3a8', x, z, 4.5);
      box(p, 1.4, 0.7, 0.4, '#d9dde0', x, z + 0.1, 9.2);
    };
    [CASS.x0 + 2, CASS.x1 - 2, CASS.x2 + 2].forEach((x, i) => peca(`refletor-${i + 1}`, `Refletor ${i + 1}`, 'Postes e refletores', () => refletor(x)));
    fab('refletor', 'Refletor', () => refletor(0, -30));

    // ---- prédios de apartamento à esquerda, atrás das amendoeiras ----
    const janelas = (cor) => canvasTex(128, 256, (g, W, H) => {
      g.fillStyle = cor; g.fillRect(0, 0, W, H);
      for (let y = 10; y < H - 16; y += 26) for (let x = 10; x < W - 10; x += 38) {
        g.fillStyle = '#5f7f95'; g.fillRect(x, y, 26, 15);
        g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x, y + 15, 26, 3);
      }
    });
    const predio = (x, z, w, h, d, cor) => {
      const lado = toon(cor), frente = toon('#ffffff', { map: janelas(cor) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lado, lado, toon('#d8d2c6'), lado, frente, lado]);
      m.position.set(x, h / 2, z); p.add(m);
    };
    [[-74, -98, 16, 19, 12, '#f4f2ec'], [-55, -104, 14, 24, 12, '#ece6da'], [-40, -94, 12, 14, 10, '#f7f5ef'], [-92, -94, 14, 15, 12, '#e9e2d4'], [-110, -100, 16, 21, 12, '#f2ede2']]
      .forEach((a, i) => peca(`predio-${i + 1}`, `Prédio ${i + 1}`, 'Prédios', () => predio(...a)));
    fab('predio', 'Prédio', () => predio(0, -100, 14, 18, 12, '#f2ede2'));
    // mureta de pedra e calçada entre a areia e a rua
    peca('mureta-fundo', 'Mureta do fundo', 'Mureta e rua', () => box(p, 160, 1.3, 1.2, '#b9b3a6', -110, -88, 0.65));

    // ---- lado esquerdo: a mureta que separa a praia da calçada e do asfalto (Av. Portugal), do mar até o fundo ----
    // a calçada e a rua ficam no alto (URCA2_MURO.alt acima da areia); a mureta entra no mar, como na foto
    const M = URCA2_MURO;
    const muroTex = canvasTex(512, 64, (g, W, H) => {
      g.fillStyle = '#a9a69d'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) { // manchas de concreto velho e umidade
        g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,72,66' : '220,218,208'},${0.06 + Math.random() * 0.12})`;
        g.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 18, 2 + Math.random() * 10);
      }
      g.fillStyle = 'rgba(60,62,58,0.35)';
      for (let x = 0; x < W; x += 64) g.fillRect(x, 0, 2, H);                 // juntas
      g.fillStyle = 'rgba(80,90,70,0.35)'; g.fillRect(0, H - 8, W, 8);       // marca da areia/água no pé
    }, [24, 1]);
    const len = M.z0 - M.z1, cz = (M.z0 + M.z1) / 2;
    peca('mureta-esquerda', 'Mureta, calçada e rua (esquerda)', 'Mureta e rua', () => {
    const muro = new THREE.Mesh(new THREE.BoxGeometry(0.7, M.alt + 0.6, len), [toon('#ffffff', { map: muroTex, emissive: '#9a9a9a', emissiveMap: muroTex }) /* a face da praia fica na sombra: luz própria para não virar uma faixa escura */, toon('#a9a69d'), toon('#c9c5ba'), toon('#a9a69d'), toon('#a9a69d'), toon('#a9a69d')]);
    muro.position.set(M.x - 0.35, (M.alt + 0.6) / 2 - 0.6, cz); // o pé enterrado na areia
    p.add(muro);
    box(p, 0.9, 0.16, len, '#d3cfc4', M.x - 0.35, cz, M.alt + 0.08);  // capa da mureta
    // calçada (pedra clara com folhas secas das amendoeiras) e o asfalto, no alto
    const calcTex = canvasTex(256, 256, (g, W, H) => {
      g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,86,78' : '240,236,226'},0.35)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
      for (let i = 0; i < 26; i++) { g.fillStyle = ['#b0703a', '#8f5a2c', '#c4934a'][i % 3]; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 5, 2.5, Math.random() * 3, 0, 7); g.fill(); }
    }, [2, 40]);
    const alto = (w, color, x, map) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, M.alt, len), toon(map ? '#ffffff' : color, map ? { map } : {}));
      m.position.set(x, M.alt / 2, cz); return chao(m);
    };
    alto(8, null, M.x - 0.7 - 4, calcTex);                 // calçada
    alto(10, '#85888c', M.x - 8.7 - 5);                     // asfalto
    alto(60, '#c9c4b8', M.x - 18.7 - 30);                   // calçada do outro lado e o resto (some atrás)
    for (let z = M.z0 - 6; z > M.z1 + 6; z -= 9) box(p, 0.15, 0.02, 3, '#f2f2f2', M.x - 8.7 - 5, z, M.alt + 0.01); // faixa da rua
    });
    // postes de luz na calçada
    const posteLuz = (x, z, y) => {
      box(p, 0.18, 7, 0.18, '#7d8186', x - 1.2, z, y + 3.5);
      box(p, 1.4, 0.18, 0.18, '#7d8186', x - 0.6, z, y + 7);
      box(p, 0.5, 0.25, 0.35, '#e9e6d8', x, z, y + 6.85);
    };
    [-24, -50].forEach((z, i) => peca(`poste-${i + 1}`, `Poste de luz ${i + 1}`, 'Postes e refletores', () => posteLuz(M.x - 0.4, z, M.alt)));
    fab('poste', 'Poste de luz', () => posteLuz(0, -30, 0));

    // ---- canoas havaianas (va'a) encostadas na mureta, em cavaletes ----
    const casco = (comp, cor) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), toon(cor)); m.scale.set(0.36, 0.3, comp / 2); return m; };
    const canoa = (cor, faixa) => {
      const g = new THREE.Group();
      g.scale.setScalar(1.35); // um pouco maiores que as de verdade, para aparecerem de longe
      const c = casco(7.2, cor); g.add(c);
      const f = casco(7.3, faixa); f.scale.set(0.37, 0.12, 3.62); f.position.y = 0.06; g.add(f); // friso colorido
      const ama = casco(3.6, faixa); ama.scale.set(0.13, 0.12, 1.8); ama.position.set(1.3, -0.05, 0.3); g.add(ama); // flutuador
      for (const dz of [-0.5, 1.1]) { const iako = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.09), toon('#e8e2d0')); iako.position.set(0.65, 0.15, dz); iako.rotation.z = -0.08; g.add(iako); }
      return g;
    };
    const cavalete = (z0, z1, canoas) => {
      for (const z of [z0 - 0.8, z1 + 0.8]) { // dois cavaletes de madeira encostados na mureta
        box(p, 0.14, 2.2, 0.14, '#7a5a3a', M.x + 0.4, z, 1.1);
        box(p, 0.14, 1.8, 0.14, '#7a5a3a', M.x + 2.4, z, 0.9);
        for (const y of [0.6, 1.4]) box(p, 2.2, 0.1, 0.14, '#8a6a46', M.x + 1.4, z, y);
      }
      canoas.forEach(([cor, faixa], i) => {
        const k = canoa(cor, faixa);
        k.position.set(M.x + 1.4, 0.95 + i * 0.8, (z0 + z1) / 2);
        k.rotation.z = 0.12 + i * 0.05; // um pouco tombadas para o lado da mureta
        k.rotation.x = Math.PI; k.rotation.y = Math.PI; // de boca para baixo, como guardam na praia
        p.add(k);
      });
    };
    peca('canoas-1', 'Cavalete com canoas 1', 'Canoas', () => cavalete(-11.5, -21, [['#f2c21a', '#ffffff'], ['#fbfaf4', '#f2c21a']]));
    peca('canoas-2', 'Cavalete com canoas 2', 'Canoas', () => cavalete(-24, -33.5, [['#f6f4ec', '#f2c21a'], ['#f2c21a', '#e8281f']]));
    fab('canoas', 'Cavalete com canoas', () => cavalete(-26, -35.5, [['#f2c21a', '#ffffff'], ['#fbfaf4', '#e8281f']]));
    // uma canoa deitada na areia, encostada na mureta
    const canoaDeitada = (x, z) => { const k = canoa('#f8f6ee', '#f2c21a'); k.position.set(x, 0.4, z); k.rotation.z = 0.5; p.add(k); };
    peca('canoa-1', 'Canoa deitada', 'Canoas', () => canoaDeitada(M.x + 1.1, -40));
    fab('canoa', 'Canoa deitada', () => canoaDeitada(0, -30));

    // ---- amendoeiras (copas largas e baixas) ----
    const copaMats = ['#3f9a3d', '#58b24a', '#2f8737'].map(c => toon(c, { flatShading: true }));
    const amendoeira = (x, z, s = 1, y = x < URCA2_MURO.x ? URCA2_MURO.alt : 0) => {
      const g = new THREE.Group();
      const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.5 * s, 5 * s, 7), toon('#6e5134'));
      tronco.position.y = 2.5 * s; g.add(tronco);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, r = (i % 3 === 0 ? 1.5 : 4.2) * s;
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2.6 + hash(x, i, z) * 1.2) * s, 1), copaMats[i % 3]);
        b.scale.y = 0.55;
        b.position.set(Math.cos(a) * r, (6.2 + (i % 2) * 1.2 + (i === 0 ? 1.4 : 0)) * s, Math.sin(a) * r * 0.6);
        g.add(b);
      }
      g.position.set(x, y, z);
      p.add(g);
    };
    // as da areia do fundo e, as duas últimas, as da calçada do lado esquerdo (em cima da mureta)
    [[-44, -80, 1.3], [-24, -74, 1.2], [-64, -84, 1.1], [-86, -82, 1.2], [M.x - 3, -40, 1.1, M.alt], [M.x - 3.5, -60, 1.15, M.alt]]
      .forEach((a, i) => peca(`amendoeira-${i + 1}`, `Amendoeira ${i + 1}`, 'Árvores', () => amendoeira(...a)));
    fab('amendoeira', 'Amendoeira', () => amendoeira(0, -30, 1.2, 0));

    // ---- na areia: outras quadras de futevôlei, uma trave e a lixeira laranja ----
    const quadrinha = (x, z) => {
      for (const dz of [-4.5, 4.5]) box(p, 0.12, 2.6, 0.12, '#f2f2f2', x, z + dz, 1.3);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.9), net.material);
      n.position.set(x, 2.05, z); n.rotation.y = Math.PI / 2; p.add(n);
    };
    const quadrinhaX = (x, z) => { // rede de frente para a câmera, como nas fotos
      for (const dx of [-4.5, 4.5]) box(p, 0.12, 2.6, 0.12, '#f2f2f2', x + dx, z, 1.3);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.9), net.material);
      n.position.set(x, 2.05, z); p.add(n);
    };
    peca('quadra-1', 'Quadra de futevôlei 1', 'Na areia', () => quadrinhaX(-26, -40));
    peca('quadra-2', 'Quadra de futevôlei 2', 'Na areia', () => quadrinhaX(16, -52));
    peca('quadra-3', 'Quadra de futevôlei 3', 'Na areia', () => quadrinha(46, -44));
    fab('quadra', 'Quadra de futevôlei', () => quadrinhaX(0, -30));
    const trave = (x, z) => {
      for (const dx of [-2.6, 2.6]) box(p, 0.14, 2.3, 0.14, '#ffffff', x + dx, z, 1.15);
      box(p, 5.4, 0.14, 0.14, '#ffffff', x, z, 2.3);
    };
    peca('trave-1', 'Trave', 'Na areia', () => trave(-52, -50));
    fab('trave', 'Trave', () => trave(0, -30));
    const lixeira = (x, z) => box(p, 0.8, 1.1, 0.8, '#ff7a1a', x, z, 0.55);
    peca('lixeira-1', 'Lixeira 1', 'Na areia', () => lixeira(4, -66));
    peca('lixeira-2', 'Lixeira 2', 'Na areia', () => lixeira(52, -62));
    fab('lixeira', 'Lixeira', () => lixeira(0, -30));

    // ---- 5.0: o Morro da Urca (um paredão enorme de granito, com mata na crista e na encosta da esquerda, e a
    // estação do bondinho lá no alto) e, atrás dele, o Pão de Açúcar (o pão de pedra, com a estação no topo),
    // ligados pelo cabo do bondinho. Números em URCA2_MORROS (no topo do arquivo).
    const MU = URCA2_MORROS.morro, PA = URCA2_MORROS.pao;
    const sorte = (i, k = 0) => hash(i * 0.731, k * 1.37, 7.1); // 0–1 fixo
    // crista do morro (altura em m) ao longo da largura (u de 0 a 1)
    const crista = u => MU.base + MU.alto * Math.exp(-(((u - MU.pico) / MU.largPico) ** 2)) + 1.6 * Math.sin(u * 23) + 0.9 * Math.sin(u * 61 + 1);
    // pintura do paredão: granito escuro com escorridos claros de água, mata na crista, na encosta da esquerda e em faixas
    const morroTex = canvasTex(1024, 384, (g, W, H) => {
      const grd = g.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#8d847d'); grd.addColorStop(1, '#615851');
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) { // escorridos e lajes
        const x = sorte(i, 1) * W, y0 = sorte(i, 2) * H * 0.5, len = H * (0.2 + sorte(i, 3) * 0.6), w = 2 + sorte(i, 4) * 9;
        g.fillStyle = i % 3 ? `rgba(160,146,136,${0.18 + sorte(i, 5) * 0.25})` : `rgba(40,32,30,${0.2 + sorte(i, 5) * 0.2})`;
        g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w, y0); g.lineTo(x + w * 0.6 + (sorte(i, 6) - 0.5) * 20, y0 + len); g.lineTo(x - w * 0.3, y0 + len); g.fill();
      }
      const copa = (x, y, r) => {
        for (let k = 0; k < 3; k++) { g.fillStyle = ['#2f6f2e', '#3f8a3a', '#57a04a'][k]; g.beginPath(); g.arc(x - k * r * 0.15, y - k * r * 0.18, r * (1 - k * 0.25), 0, 7); g.fill(); }
      };
      for (let i = 0; i < 1300; i++) {
        const u = sorte(i, 7), v = sorte(i, 8); // v = 0 no pé, 1 na crista
        const cristaV = 0.9 + 0.05 * Math.sin(u * 31);                  // faixa de mata na crista
        const esquerda = u < MU.mataEsq + 0.06 * Math.sin(v * 9);        // encosta da esquerda toda de mata
        const faixa = Math.abs(v - (0.25 + u * 0.5) - 0.08 * Math.sin(u * 17)) < 0.05 && u > 0.35; // uma faixa de mata em diagonal
        const pe = v < 0.12 && sorte(i, 9) < 0.7;                       // mato no pé do paredão
        if (v > cristaV || esquerda || faixa || pe) copa(u * W, (1 - v) * H, 6 + sorte(i, 10) * 10);
      }
    });
    const xMorro = u => MU.x0 + u * (MU.x1 - MU.x0);
    // estações do bondinho (prédios brancos) no alto do Morro da Urca e no topo do Pão de Açúcar
    const estacao = (x, y, z, w) => {
      box(p, w, 3.6, w * 0.7, '#f4f1ea', x, z, y + 1.6);
      box(p, w * 1.08, 0.7, w * 0.76, '#5b6670', x, z, y + 3.7);
      box(p, w * 0.3, 2.2, w * 0.3, '#e9e6dc', x + w * 0.25, z, y + 4.8);
      box(p, 0.25, 4, 0.25, '#9aa0a6', x - w * 0.3, z, y + 6);           // antena
    };
    const uEst = MU.pico + MU.estacao, hEst = crista(uEst);
    const est = new THREE.Vector3(xMorro(uEst), hEst - 0.5, MU.z - hEst * MU.inclina);
    const ancoraA = new THREE.Object3D(), ancoraB = new THREE.Object3D(); // onde o cabo do bondinho chega em cada estação
    peca('morro', 'Morro da Urca (com a estação)', 'Morros', () => {
    { // o paredão: uma malha larga, de frente para a quadra, que se inclina para trás à medida que sobe
      const nu = 140, nv = 36, W = MU.x1 - MU.x0;
      const geo = new THREE.PlaneGeometry(1, 1, nu, nv);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i), v = uv.getY(i), h = crista(u);
        const bojo = noise3(u * 9, v * 4, 2) * 5 + Math.sin(u * 40) * 1.5;
        pos.setXYZ(i, MU.x0 + u * W, v * h, MU.z - v * h * MU.inclina + bojo * (0.3 + v));
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, toon('#ffffff', { map: morroTex, side: THREE.DoubleSide, emissive: '#3a332f', emissiveMap: morroTex }));
      m.material.fog = false;
      p.add(m);
      // as costas do morro (mata), para não aparecer o vazio atrás da crista por um ângulo baixo
      const costas = mountain({ parent: p, x: (MU.x0 + MU.x1) / 2, z: MU.z - 60, sx: W / 2, sy: MU.base + MU.alto * 0.6, sz: 50, seed: 65, green: '#3a7f38', rock: '#5a4a43', rocky: 0.1 });
      costas.material.fog = false;
    }
    estacao(est.x, est.y, est.z, 12);
    ancoraA.position.set(est.x, est.y + 4, est.z); p.add(ancoraA);
    });
    // Pão de Açúcar: um "pão" de granito (perfil de sino, um pouco inclinado), com riscos verticais e tufos de mata
    const paoTex = canvasTex(512, 512, (g, W, H) => {
      g.fillStyle = '#9c8a80'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 220; i++) {
        const x = sorte(i, 11) * W, w = 2 + sorte(i, 12) * 7, y0 = sorte(i, 13) * H * 0.6;
        g.fillStyle = i % 2 ? `rgba(196,182,170,${0.2 + sorte(i, 14) * 0.3})` : `rgba(92,78,72,${0.2 + sorte(i, 14) * 0.3})`;
        g.fillRect(x, y0, w, H * (0.15 + sorte(i, 15) * 0.5));
      }
      for (let i = 0; i < 160; i++) { // tufos de mata, mais na metade de baixo e na sombra
        const x = sorte(i, 16) * W, y = H * (0.45 + sorte(i, 17) * 0.55);
        if (sorte(i, 18) < 0.55) { g.fillStyle = ['#3c7f3a', '#4f9447'][i % 2]; g.beginPath(); g.arc(x, y, 4 + sorte(i, 19) * 9, 0, 7); g.fill(); }
      }
    });
    const paoPts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      paoPts.push(new THREE.Vector2(Math.max(0.01, PA.raio * Math.pow(Math.max(0, 1 - Math.pow(t, 2.4)), 0.5) * (1 - 0.18 * t)), t * PA.altura));
    }
    const paoGeo = new THREE.LatheGeometry(paoPts, 40);
    { const pos = paoGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), t = y / PA.altura;
        const n = 1 + noise3(x * 0.15, y * 0.1, z * 0.15) * 0.06;
        pos.setXYZ(i, x * n + t * t * PA.inclina, y, z * n * 0.85);
      }
      paoGeo.computeVertexNormals(); }
    const pao = new THREE.Mesh(paoGeo, toon('#ffffff', { map: paoTex, emissive: '#4a403b', emissiveMap: paoTex }));
    pao.material.fog = false;
    pao.position.set(PA.x, -2, PA.z);
    const topoPao = new THREE.Vector3(PA.x + PA.inclina, PA.altura - 2, PA.z);
    peca('pao', 'Pão de Açúcar (com a estação)', 'Morros', () => {
      p.add(pao);
      estacao(topoPao.x, topoPao.y - 0.6, topoPao.z, 8);
      ancoraB.position.set(topoPao.x, topoPao.y + 3.2, topoPao.z); p.add(ancoraB);
    });
    // o cabo (dois fios) e o bondinho indo e voltando, com a barriga do cabo; o cabo vai de uma estação à outra
    // (refazCabo: segue o morro e o Pão de Açúcar quando eles mudam de lugar no editor de arena)
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    const fio = new THREE.LineBasicMaterial({ color: '#2b2b2b' });
    const barriga = s => Math.sin(s * Math.PI) * URCA2_MORROS.barriga;
    const cabo = new THREE.Group(); p.add(cabo);
    const fios = [-0.7, 0.7].map(dz => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 31 }, () => new THREE.Vector3())), fio);
      l.frustumCulled = false; cabo.add(l); return { l, dz };
    });
    refazCabo = () => {
      p.updateWorldMatrix(true, false);
      a.copy(p.worldToLocal(ancoraA.getWorldPosition(new THREE.Vector3())));
      b.copy(p.worldToLocal(ancoraB.getWorldPosition(new THREE.Vector3())));
      for (const { l, dz } of fios) {
        const pos = l.geometry.attributes.position;
        for (let k = 0; k <= 30; k++) { const s = k / 30; const q = a.clone().lerp(b, s); pos.setXYZ(k, q.x, q.y - barriga(s), q.z + dz); }
        pos.needsUpdate = true; l.geometry.computeBoundingSphere();
      }
    };
    refazCabo();
    registraPeca('urca2', 'bondinho', 'Bondinho (cabo e cabine)', cabo, { grupo: 'Morros', fixo: true });
    const bonde = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 3.4), toon('#d9eef6')); cab.position.y = -3;
    const teto = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.6, 3.6), toon('#f2c21a')); teto.position.y = -1.1;
    const piso = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.6, 3.6), toon('#f2c21a')); piso.position.y = -4.8;
    const haste = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 0.3), toon('#555555')); haste.position.y = -0.4;
    bonde.add(cab, teto, piso, haste); cabo.add(bonde);
    updaters.push(t => {
      if (!p.visible) return;
      const s = (Math.sin(t * 0.05) + 1) / 2; // vai e volta devagar
      bonde.position.lerpVectors(a, b, s);
      bonde.position.y -= barriga(s);
    });
  }

  // 5.0 Artes: paisagem da arena enviada no editor de artes (cenarios/cts/<bairro>-arena) — um painel
  // grande atrás do mar no lugar dos morros desenhados; x, y em metros, escala 1 = 600 m de largura
  for (const id of Object.keys(marks)) {
    quandoArte(`cenarios/cts/${id}-arena`, (img, t) => {
      const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
      const w = 600 * (t.escala ?? 1), h = w * img.height / (img.width || 1);
      const pano = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, fog: true }));
      pano.position.set(t.x || 0, h / 2 - 2 + (t.y || 0), -270);
      for (const c of marks[id].children) if (!c.userData.chao) c.visible = false; // o gramado e o alambrado do CT privado ficam
      marks[id].userData.temPaisagem = true; // 5.0 Editor de arena: as peças continuam escondidas (aplicaVisivel)
      marks[id].add(pano);
    });
  }

  // postos de salva-vidas: o número muda com a praia (Copacabana 5, Ipanema 9, Leblon 12)
  const postoAt = {};

  // ---------- quadra ----------
  const lineMat = toon('#1d5cff');
  const lw = 0.08;
  const addLine = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), lineMat);
    m.position.set(x, 0.012, z);
    root.add(m);
  };
  addLine(COURT.halfLen * 2 + lw, lw, 0, -COURT.halfWid);
  addLine(COURT.halfLen * 2 + lw, lw, 0, COURT.halfWid);
  addLine(lw, COURT.halfWid * 2, -COURT.halfLen, 0);
  addLine(lw, COURT.halfWid * 2, COURT.halfLen, 0);

  // postes
  const poleTex = arteTex('cenarios/arena/poste', 32, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#19c26b' : '#ffd21a'; g.fillRect(0, i * h / 8, w, h / 8); }
  });
  for (const z of [-5.3, 5.3]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.7, 12), toon('#ffffff', { map: poleTex }));
    pole.position.set(0, 1.35, z);
    root.add(pole);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), toon('#ff5fa2'));
    cap.position.set(0, 2.72, z);
    root.add(cap);
  }
  // rede
  const netTex = arteTex('cenarios/arena/rede', 1024, 96, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(25,20,45,0.9)';
    g.lineWidth = 1.6;
    const cell = 9.6;
    for (let x = 0; x <= w; x += cell) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += cell) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 8);
    g.fillStyle = '#1d5cff'; g.fillRect(0, 8, w, 2);
    g.fillStyle = '#ffffff'; g.fillRect(0, h - 5, w, 5);
  });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.0), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, fog: true }));
  net.rotation.y = Math.PI / 2;
  net.position.set(0, COURT.netH - 0.5, 0);
  root.add(net);
  // antenas
  const antTex = arteTex('cenarios/arena/antena', 16, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff3b4f'; g.fillRect(0, i * h / 8, w, h / 8); } });
  for (const z of [-COURT.halfWid, COURT.halfWid]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6), toon('#ffffff', { map: antTex }));
    a.position.set(0, COURT.netH + 0.1, z);
    root.add(a);
  }

  buildUrca2(marks.urca2);

  // ---------- adereços de praia ----------
  function umbrella(x, z, colors, tilt = 0) {
    const g = new THREE.Group();
    const segs = 12;
    const geo = new THREE.ConeGeometry(1.35, 0.55, segs, 1, true).toNonIndexed();
    const cols = new Float32Array(geo.attributes.position.count * 3);
    const cA = new THREE.Color(colors[0]), cB = new THREE.Color(colors[1]);
    for (let i = 0; i < geo.attributes.position.count; i += 3) {
      const face = Math.floor(i / 3);
      const c = (Math.floor(face / 2) % 2) ? cA : cB;
      for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const top = new THREE.Mesh(geo, toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
    top.position.y = 2.25;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), toon('#f4f4f4'));
    pole.position.y = 1.15;
    g.add(top, pole);
    g.position.set(x, 0, z);
    g.rotation.z = tilt;
    root.add(g);
    return g;
  }
  // 5.2: cadeira de praia de verdade (espreguiçadeira dobrável): armação de ripas de madeira e lona listrada
  // pendurada entre a barra da frente do assento e a barra de cima do encosto. Vista de lado: a frente para +x,
  // o encosto para −x (como a cadeirinha antiga). 6 cores de lona (cor = 0 a 5) e a madeira em
  // src/data/arenas.js → cadeiras (editor de Arena → Cadeiras de praia); valem para todas as arenas.
  // Antes: assento e encosto em duas caixas (restauração: "Restauracao 5.2 - antes da cadeira de praia").
  const CAD = { madeira: toon(CADEIRAS_PADRAO.madeira), lonas: [], tex: [] };
  for (let k = 0; k < 6; k++) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 8;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    CAD.tex.push(t); CAD.lonas.push(toon('#ffffff', { map: t, side: THREE.DoubleSide }));
  }
  function aplicaCadeiras(cfg) {
    const C = { ...CADEIRAS_PADRAO, ...(cfg || {}) }, cores = C.cores || CADEIRAS_PADRAO.cores;
    const n = Math.max(2, Math.round(+C.listras || CADEIRAS_PADRAO.listras));
    CAD.madeira.color.set(C.madeira || CADEIRAS_PADRAO.madeira);
    CAD.tex.forEach((t, k) => {
      const g = t.image.getContext('2d'), w = t.image.width / n;
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? (C.creme || CADEIRAS_PADRAO.creme) : (cores[k] || CADEIRAS_PADRAO.cores[k]); g.fillRect(Math.floor(i * w), 0, Math.ceil(w) + 1, 8); }
      t.needsUpdate = true;
    });
  }
  aplicaCadeiras((ARENAS || {}).cadeiras);
  // geometrias da cadeira (iguais para todas)
  const CG = (() => {
    const A0 = [0.40, 0], A1 = [-0.36, 1.02];              // armação de fora: pé da frente → topo do encosto
    const at = k => [A0[0] + (A1[0] - A0[0]) * k, A0[1] + (A1[1] - A0[1]) * k];
    const B0 = [-0.62, 0], B1 = at(0.55);                  // pés de trás, apoiados no meio da armação de fora
    const C0 = [0.66, 0.44], C1 = [-0.40, 0.10];           // armação do assento: barra da lona na frente, ponta nos pés de trás
    const ripa = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const geo = new THREE.BoxGeometry(L, 0.045, 0.026); geo.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])); geo.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); return geo; };
    const barra = (p, meia) => { const geo = new THREE.CylinderGeometry(0.017, 0.017, meia * 2 + 0.03, 8); geo.rotateX(Math.PI / 2); geo.translate(p[0], p[1], 0); return geo; };
    // lona: tira curva (bezier) da barra da frente do assento até a barra de cima do encosto, com barriga
    const N = 16, MZ = 0.25, Q = [0.1, -0.23], pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s;
      const px = a * C0[0] + b * Q[0] + c * A1[0], py = a * C0[1] + b * Q[1] + c * A1[1] + 0.012;
      pos.push(px, py, -MZ, px, py, MZ); uv.push(0, s, 1, s);
      if (i) { const j = i * 2; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
    }
    const lona = new THREE.BufferGeometry();
    lona.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lona.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    lona.setIndex(idx); lona.computeVertexNormals();
    return {
      lona,
      ripas: [[A0, A1, 0.315], [B0, B1, 0.235], [C0, C1, 0.275]].map(([a, b, z]) => ({ geo: ripa(a, b), z })),
      barras: [barra(A1, 0.315), barra(at(0.07), 0.315), barra(C0, 0.275), barra([B0[0] + 0.03, 0.06], 0.235)], // 5.2: sem a barra atravessada no meio do encosto (pedido do Paulo)
    };
  })();
  function chair(x, z, cor, rot) {
    const g = new THREE.Group();
    for (const r of CG.ripas) for (const sz of [-1, 1]) { const m = new THREE.Mesh(r.geo, CAD.madeira); m.position.z = sz * r.z; g.add(m); }
    for (const b of CG.barras) g.add(new THREE.Mesh(b, CAD.madeira));
    g.add(new THREE.Mesh(CG.lona, CAD.lonas[((cor % 6) + 6) % 6]));
    g.position.set(x, 0, z); g.rotation.y = rot;
    root.add(g);
    return g;
  }
  function palm(x, z, h = 7, lean = 0.15) {
    const g = new THREE.Group();
    const trunkMat = toon('#9c6b3f');
    let px = 0, py = 0;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - i * 0.008, 0.2 - i * 0.008, h / n + 0.05, 7), trunkMat);
      const a = lean * (i / n) * 1.6;
      px += Math.sin(a) * h / n; py += Math.cos(a) * h / n;
      seg.position.set(px - Math.sin(a) * h / n / 2, py - Math.cos(a) * h / n / 2, 0);
      seg.rotation.z = -a;
      g.add(seg);
    }
    const leafMat = toon('#2f9e44', { side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.4, 4, 1), leafMat);
      leaf.scale.z = 0.25;
      leaf.geometry.translate(0, 1.7, 0);
      const pivot = new THREE.Group();
      pivot.position.set(px, py, 0);
      pivot.rotation.y = (i / 8) * Math.PI * 2;
      leaf.rotation.z = -1.9 - (i % 2) * 0.25;
      pivot.add(leaf);
      g.add(pivot);
    }
    for (let i = 0; i < 3; i++) {
      const coco = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), toon('#6b4a1f'));
      coco.position.set(px + Math.cos(i * 2.1) * 0.22, py - 0.25, Math.sin(i * 2.1) * 0.22);
      g.add(coco);
    }
    g.position.set(x, 0, z);
    g.rotation.y = hash(x, z, 1) * 6;
    root.add(g);
    occluders.push({ obj: g, x, z, r: 3.4 });
    return g;
  }
  function posto(x, z, label) {
    const g = new THREE.Group();
    const legMat = toon('#e9e9e9');
    for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.14), legMat);
      leg.position.set(lx, 1.2, lz);
      g.add(leg);
    }
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), toon('#ff7a1a'));
    cabin.position.y = 3.2;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.9, 4), toon('#ffffff'));
    roof.position.y = 4.45; roof.rotation.y = Math.PI / 4;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.6), new THREE.MeshBasicMaterial({
      map: arteTex('cenarios/arena/placa-posto-' + String(label).replace(/\D/g, ''), 256, 76, (c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#e8281f'; c.font = '900 50px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(label, w / 2, h / 2 + 3);
      }), fog: true,
    }));
    sign.position.set(0, 3.25, 1.11);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshBasicMaterial({ color: '#e8281f', side: THREE.DoubleSide, fog: true }));
    flag.position.set(0.45, 5.6, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), legMat);
    mast.position.y = 5.2;
    g.add(cabin, roof, sign, flag, mast);
    g.position.set(x, 0, z);
    root.add(g);
    updaters.push(t => { flag.rotation.y = Math.sin(t * 3 + x) * 0.25; flag.position.x = 0.45 * Math.cos(flag.rotation.y); });
  }
  function kiosk(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.4, 8), toon('#1fbf6a'));
    base.position.y = 1.2;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.84, 1.84, 0.4, 8), toon('#ffd21a'));
    band.position.y = 2.0;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.3, 8), toon('#ff5a3c'));
    roof.position.y = 3.05;
    g.add(base, band, roof);
    g.position.set(x, 0, z);
    root.add(g);
    return g;
  }

  const UMB = [['#ff5a3c', '#ffffff'], ['#1d5cff', '#ffd21a'], ['#19c26b', '#ffffff'], ['#ff5fa2', '#ffd21a'], ['#9b5cff', '#ffffff'], ['#ffd21a', '#ff5a3c']];
  const spots = [
    [-15, -3], [-19, -8], [-13, -11], [-24, -4], [-28, -10], [-35, -6], [-44, -9], [-55, -5],
    [15, -4], [20, -9], [14, -12], [26, -5], [31, -11], [38, -7], [47, -10], [58, -6],
    [-6, -12.5], [5, -13], [-60, -12], [66, -12],
  ];
  const adereco = []; // 5.0 Editor de arena: [id, nome, grupo, objeto] — os da praia que também aparecem na Urca 2
  spots.forEach(([x, z], i) => {
    adereco.push([`guarda-sol-${i + 1}`, `Guarda-sol ${i + 1}`, 'Guarda-sóis e cadeiras', umbrella(x, z, UMB[i % UMB.length], (hash(x, z, 2) - 0.5) * 0.18)]);
    if (i % 2 === 0) adereco.push([`cadeira-${i / 2 + 1}`, `Cadeira ${i / 2 + 1}`, 'Guarda-sóis e cadeiras', chair(x + 1.1, z + 0.6, i / 2, hash(x, z, 5) * 2)]);
  });
  // os dois coqueiros perto da quadra ficam atrás das placas de publicidade das linhas de fundo
  [[-14.6, -1.2], [14.8, -1.6], [-18, -13], [21, -13.5], [-40, -2], [44, -2], [-70, -8], [74, -8]].forEach(([x, z], i) =>
    adereco.push([`coqueiro-${i + 1}`, `Coqueiro ${i + 1}`, 'Árvores', palm(x, z, 6.5 + (i % 3), 0.12 + (i % 2) * 0.1)]));
  for (const [id, label] of [['copacabana', 'POSTO 5'], ['ipanema', 'POSTO 9'], ['leblon', 'POSTO 12']].filter(([id]) => marks[id])) {
    posto(17, -8.5, label);
    postoAt[id] = root.children[root.children.length - 1];
  }
  adereco.push(['quiosque-1', 'Quiosque', 'Na areia', kiosk(-22, -1.5)]);
  // 5.0 Urca 2: guarda-sóis, cadeiras, coqueiros e o quiosque que ficariam em cima da calçada (atrás da mureta)
  const atrasDoMuro = root.children.filter(o => o.isGroup && o.position.x < URCA2_MURO.x + 0.6 && o.position.z > -20 && o.position.z < 0);
  // os outros também são peças da Urca 2 (compartilhadas: o que se mexe vale só nela; nas outras arenas ficam onde sempre)
  for (const [id, nome, grupo, obj] of adereco) if (!atrasDoMuro.includes(obj)) registraPeca('urca2', id, nome, obj, { grupo, compartilhada: true });
  const novoNaUrca2 = obj => embrulha(marks.urca2, [obj]);
  FABRICAS.coqueiro = { nome: 'Coqueiro', fazer: () => novoNaUrca2(palm(0, -30, 7, 0.15)) };
  FABRICAS['guarda-sol'] = { nome: 'Guarda-sol', fazer: () => novoNaUrca2(umbrella(0, -30, UMB[0])) };
  FABRICAS.cadeira = { nome: 'Cadeira de praia', fazer: () => novoNaUrca2(chair(0, -30, 1, 0.6)) };
  FABRICAS.quiosque = { nome: 'Quiosque', fazer: () => novoNaUrca2(kiosk(0, -30)) };

  // ---------- barcos e nuvens ----------
  const boats = [];
  for (const [x, z, s] of [[-30, -70, 1], [25, -110, 0.8], [70, -60, 0.9], [-70, -140, 0.7]]) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 1), toon('#ffffff'));
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.4, 3), toon('#ff5fa2'));
    sail.position.y = 2; sail.scale.z = 0.15;
    g.add(hull, sail);
    g.scale.setScalar(s * 1.6);
    g.position.set(x, 0, z);
    root.add(g);
    boats.push(g);
  }
  updaters.push(t => boats.forEach((b, i) => { b.position.y = Math.sin(t * 1.2 + i) * 0.2; b.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.06; b.position.x += 0.004 * (i % 2 ? 1 : -1); }));

  const cloudTex = arteTex('cenarios/arena/nuvem', 256, 128, (g, w, h) => {
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of [[70, 80, 34], [110, 60, 44], [155, 72, 38], [190, 86, 26], [45, 92, 24], [130, 92, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(180,215,245,0.6)'; g.fillRect(0, 100, w, 28);
  });
  const clouds = [];
  for (const [x, y, z, s] of [[-120, 70, -380, 60], [40, 90, -420, 80], [180, 60, -360, 50], [-240, 95, -420, 70], [300, 80, -440, 70]]) {
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, fog: false, depthWrite: false }));
    c.position.set(x, y, z);
    c.scale.set(s, s / 2, 1);
    root.add(c);
    clouds.push(c);
  }
  updaters.push(t => clouds.forEach((c, i) => { c.position.x += 0.01 * (1 + i * 0.3); if (c.position.x > 420) c.position.x = -420; }));

  // sol
  const sunTex = arteTex('cenarios/arena/sol', 128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,245,200,0.9)'); gr.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, fog: false, depthWrite: false, transparent: true }));
  sunS.position.set(-160, 150, -450); sunS.scale.set(90, 90, 1);
  root.add(sunS);

  // ---------- publicidade: placas, bandeirinha da rede e avião com faixa (src/scene/ads.js) ----------
  // fica fora do root do cenário: assim não passa pelo filtro de pincel/caneta e as marcas
  // continuam nítidas (como os atletas), testando profundidade contra o cenário
  const ads = buildAds(scene, { toon });
  updaters.push((t, camera) => ads.update(t, camera));

  // 5.0 Editor de arena: põe cada peça onde os dados mandam (pecas = mexidas, novos = acrescentadas)
  let dadosArena = ARENAS, hoodAtual = 'copacabana';
  const dadoDe = (arena, pc) => { const D = (dadosArena || {})[arena] || {}; return pc.novo ? (D.novos || []).find(n => n.id === pc.id) : (D.pecas || {})[pc.id]; };
  function aplicaPeca(pc, d) {
    const o = pc.obj, v = pc.fixo ? pc.base : { ...pc.base, ...(d || {}) };
    o.position.set(+v.x || 0, +v.y || 0, +v.z || 0);
    o.rotation.y = (+v.giro || 0) * Math.PI / 180;
    o.scale.setScalar(Math.max(0.05, +v.escala || 1));
    o.userData.removida = !!(d && d.removido);
    const oc = occluders.find(q => q.obj === o || q.obj.parent?.parent === o);
    if (oc) { oc.x = o.position.x; oc.z = o.position.z; }
  }
  function aplicaVisivel() {
    const L = PECAS.urca2 || {}, naUrca2 = hoodAtual === 'urca2';
    for (const id in L) {
      const pc = L[id];
      if (pc.compartilhada) {
        aplicaPeca(pc, naUrca2 ? dadoDe('urca2', pc) : null);
        pc.obj.userData.escondido = naUrca2 && pc.obj.userData.removida;
      } else pc.obj.userData.escondido = pc.obj.userData.removida;
      pc.obj.visible = !pc.obj.userData.escondido && !(!pc.compartilhada && marks.urca2.userData.temPaisagem && !pc.obj.userData.chao);
    }
    // o cabo do bondinho vai de uma estação à outra: some se faltar uma delas
    if (L.bondinho) L.bondinho.obj.visible = !L.bondinho.obj.userData.removida && !(L.morro && L.morro.obj.userData.removida) && !(L.pao && L.pao.obj.userData.removida);
    refazCabo();
  }
  function aplicaArena(dados = dadosArena) {
    dadosArena = dados;
    aplicaCadeiras((dados || {}).cadeiras); // 5.2: cores das cadeiras de praia
    const L = PECAS.urca2 ||= {}, D = (dados || {}).urca2 || {};
    for (const id in L) if (L[id].novo) { L[id].obj.removeFromParent(); delete L[id]; } // os acrescentados são refeitos
    for (const n of D.novos || []) {
      const f = FABRICAS[n.tipo];
      if (f && n.id && !L[n.id]) registraPeca('urca2', n.id, n.nome || f.nome, f.fazer(), { grupo: 'Acrescentados', novo: true, tipo: n.tipo });
    }
    for (const id in L) if (!L[id].compartilhada) aplicaPeca(L[id], dadoDe('urca2', L[id]));
    aplicaVisivel();
  }
  aplicaArena(ARENAS);

  // bairro da partida: liga a paisagem dele (e esconde o mar no CT privado de Jacarepaguá)
  function setHood(id) {
    const hood = marks[id] ? id : 'copacabana';
    for (const k in marks) marks[k].visible = k === hood;
    for (const k in postoAt) postoAt[k].visible = k === hood;
    const dry = hood === 'jacarepagua';
    const frente = hood === 'urca2'; // 5.0 Urca 2: o mar é o do lado da câmera (dentro do grupo dela) e a areia é outra
    sea.visible = !dry && !frente; foam.visible = !dry && !frente; sandMain.visible = !frente;
    for (const b of boats) b.visible = !dry && !frente;
    for (const o of atrasDoMuro) { o.userData.escondido = frente; o.visible = !frente; }
    ads.setArena(hood); // 5.0: rota do avião por arena (src/data/praia.js → aviao)
    hoodAtual = hood; aplicaVisivel(); // 5.0 Editor de arena: as peças compartilhadas mexidas valem só na Urca 2
    api.marNaFrente = frente;
    api.limiteEsq = frente ? URCA2_MURO.x + 0.8 : null; // o público que anda não atravessa a mureta
  }
  // 5.2: banco da pausa técnica no guarda-sol (src/banco.js): 1 guarda-sol e n cadeiras de praia lado a lado em x,
  // um pouco atrás (z) de onde os atletas sentam; olha = +1 (sentados olhando para +x) ou −1. O grupo fica no meio do
  // banco, na linha dos atletas; quem chama põe na posição e tira (removeFromParent) quando acaba.
  function fazBanco({ guardaSol = 0, cadeira = 0, n = 2, espaco = 1.2, olha = 1, escalaCadeira = 1.3, escalaGuardaSol = 1.12 } = {}) {
    const g = new THREE.Group(), n0 = root.children.length;
    const u = umbrella(0, -0.55, UMB[((guardaSol | 0) % UMB.length + UMB.length) % UMB.length], olha * 0.05);
    u.scale.set(escalaGuardaSol, escalaGuardaSol * 1.18, escalaGuardaSol);
    const cads = [];
    for (let i = 0; i < n; i++) { const c = chair((i - (n - 1) / 2) * espaco, -0.5, cadeira | 0, olha > 0 ? 0 : Math.PI); c.scale.setScalar(escalaCadeira); cads.push(c); }
    for (const o of root.children.slice(n0)) g.add(o);
    // 5.2: giro (graus em volta do eixo de pé) e inclinação (graus para trás) de cada cadeira; tamanho = escala.
    // Ajustável ao vivo (pausaTecnica.giroCadeira / inclinaCadeira / escalaCadeira; Editor de posição)
    g.userData.ajustaCadeiras = ({ escala = escalaCadeira, giro = 0, inclina = 0 } = {}) => {
      for (const c of cads) {
        c.scale.setScalar(escala);
        c.rotation.set(0, (olha > 0 ? 0 : Math.PI) + THREE.MathUtils.degToRad(giro) * olha, THREE.MathUtils.degToRad(inclina), 'YXZ');
      }
    };
    root.add(g);
    return g;
  }
  const api = { root, ads, setHood, fazBanco, marNaFrente: false, update(t, camera) { for (const u of updaters) u(t, camera); },
    // 5.0 Editor de arena (docs/editor-arena.html)
    pecas: arena => PECAS[arena] || {},
    fabricas: () => Object.entries(FABRICAS).map(([tipo, f]) => ({ tipo, nome: f.nome })),
    aplicaArena,
    aplicaPeca: (arena, id, d) => { const pc = (PECAS[arena] || {})[id]; if (!pc) return; aplicaPeca(pc, d); aplicaVisivel(); },
  };
  setHood('copacabana');

  return api;
}
