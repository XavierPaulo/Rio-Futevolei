// 5.0 Artes: troca das artes desenhadas por código por imagens enviadas no editor de artes
// (docs/editor-artes.html). Os dados ficam em src/data/artes.js; aqui ficam o catálogo (o que dá
// para trocar, com nome, descrição, tamanho e tipo) e o carregamento das imagens.
// Os códigos seguem "grupo/subgrupo/nome" (os mesmos do catálogo em PDF das artes):
//   personagens/atletas/<atleta>          atleta inteiro (imagem parada)
//   personagens/pecas/<atleta|todos>-<peça> peças do corpo (cabeça, tronco, braço, antebraço, mão, coxa, canela, pé)
//   personagens/bola/bola                 a bola
//   cenarios/cts/<bairro>-arena           paisagem de fundo da arena (partida)
//   cenarios/bairros/<bairro>-paisagem    paisagem de fundo da rua (Modo História)
//   cenarios/bairros/fachada-<prédio>     fachada de prédio da rua
//   cenarios/interiores/<lugar>           interior de loja (fundo do menu dela)
//   cenarios/placas/placa-ct | placa-onibus
//   cenarios/arena/<textura>              texturas da arena (areia, espuma, rede, poste, antena, alambrado, placa-posto-N, nuvem, sol)
//   cenarios/rua/<textura>                texturas da rua do Modo História (calçadão, posto, alambrado do clube, obras, rede da quadrinha)
// Só o estilo Colagem usa as artes dos atletas e da bola; as de cenário valem em todos os estilos.
import ARTES from '../data/artes.js';

export { ARTES };

// peças do corpo: como a imagem é encaixada no esqueleto do atleta
export const PECAS = {
  cabeca: { nome: 'Cabeça', desc: 'Cabeça com cabelo, rosto, chapéu e acessórios. Gira com o pescoço.', tamanho: '256 × 256 px', encaixe: 'centro da imagem = centro da cabeça' },
  pescoco: { nome: 'Pescoço', desc: 'O pescoço, entre o tronco e a cabeça (sem a imagem, fica o pescoço desenhado pelo jogo).', tamanho: '64 × 128 px', encaixe: 'em pé: topo = base da cabeça, base = ombros' },
  tronco: { nome: 'Tronco', desc: 'Tronco com a blusa (regata, camiseta…) e a cintura da bermuda, do quadril ao pescoço.', tamanho: '128 × 256 px', encaixe: 'em pé: topo = pescoço, base = quadril' },
  braco: { nome: 'Braço', desc: 'Braço do ombro ao cotovelo (com a manga e a tatuagem, se tiver).', tamanho: '64 × 160 px', encaixe: 'em pé: topo = ombro, base = cotovelo' },
  antebraco: { nome: 'Antebraço', desc: 'Antebraço do cotovelo ao pulso (com munhequeira, relógio ou pulseiras).', tamanho: '64 × 160 px', encaixe: 'em pé: topo = cotovelo, base = pulso' },
  mao: { nome: 'Mão', desc: 'A mão, na ponta do antebraço.', tamanho: '64 × 64 px', encaixe: 'centro da imagem = centro da mão; dedos para baixo' },
  coxa: { nome: 'Coxa', desc: 'Coxa do quadril ao joelho, com a perna da bermuda ou da sunga.', tamanho: '64 × 192 px', encaixe: 'em pé: topo = quadril, base = joelho' },
  canela: { nome: 'Canela', desc: 'Perna do joelho ao tornozelo.', tamanho: '64 × 192 px', encaixe: 'em pé: topo = joelho, base = tornozelo' },
  pe: { nome: 'Pé', desc: 'Pé descalço (ou o pé de pato), do tornozelo à ponta dos dedos.', tamanho: '96 × 64 px', encaixe: 'deitado: calcanhar à esquerda, ponta dos dedos à direita' },
  // 5.0: mão e pé do lado de trás, quando são diferentes dos da frente (sem elas, o lado de trás usa a Mão / o Pé)
  maoTras: { nome: 'Mão de trás', desc: 'A mão do braço de trás, quando é diferente da da frente (sem ela, vale a Mão).', tamanho: '64 × 64 px', encaixe: 'centro da imagem = centro da mão; dedos para baixo' },
  peTras: { nome: 'Pé de trás', desc: 'O pé da perna de trás, quando é diferente do da frente (sem ele, vale o Pé).', tamanho: '96 × 64 px', encaixe: 'deitado: calcanhar à esquerda, ponta dos dedos à direita' },
  // 5.0: membros "rubber hose" (de desenho animado antigo): uma peça só, sem cotovelo/joelho, que dobra em
  // curva seguindo as mesmas poses. Com ela, braço+antebraço (ou coxa+canela) são ignorados.
  // X e Y do editor deslocam o ombro/quadril (em px do desenho de 256 px, no sentido do tronco).
  bracoInteiro: { nome: 'Braço inteiro (rubber hose)', desc: 'Braço inteiro, do ombro ao pulso, sem cotovelo: dobra em curva como mangueira, nas mesmas poses dos outros atletas. Substitui braço e antebraço. X e Y mudam a posição do ombro.', tamanho: '64 × 256 px', encaixe: 'em pé: topo = ombro, base = pulso' },
  pernaInteira: { nome: 'Perna inteira (rubber hose)', desc: 'Perna inteira, do quadril ao tornozelo (com a perna da bermuda), sem joelho: dobra em curva como mangueira. Substitui coxa e canela. X e Y mudam a posição do quadril.', tamanho: '64 × 288 px', encaixe: 'em pé: topo = quadril, base = tornozelo' },
  // 5.2: rosto de agonia — a mesma cabeça com o rosto triste, usada só quando a pose pede rosto triste ou tonto
  // (sad, dizzy: caído, empurrado/cambaleio, começo do levantando, ponto do adversário e derrota). Sem ela, vale a Cabeça.
  cabecaTriste: { nome: 'Cabeça triste (agonia)', desc: 'A mesma cabeça com o rosto de tristeza/agonia, mesmo tamanho e enquadramento da Cabeça. Aparece quando o atleta cai, é empurrado, leva ponto ou perde (rostos "sad" e "dizzy" das animações). Sem ela, fica a Cabeça de sempre.', tamanho: '256 × 256 px', encaixe: 'igual à Cabeça: centro da imagem = centro da cabeça' },
};
export const PECA_IDS = Object.keys(PECAS);

const PNG = 'PNG com fundo transparente';
// Catálogo de tudo o que dá para trocar. Recebe as listas do jogo (o editor monta):
//   atletas: [[id, nome]] · bairros: [[id, nome, nome do CT]] · predios: [[id, nome]] · interiores: [[id, nome]]
//   arenas: [[id, nome, nome do CT]] — arenas que não são bairros (5.0: Urca 2), só com a paisagem da arena
export function catalogoArtes({ atletas = [], bairros = [], predios = [], interiores = [], arenas = [] } = {}) {
  const L = [];
  const add = (codigo, grupo, sub, nome, desc, tamanho, tipo, extra = {}) => L.push({ codigo, grupo, sub, nome, desc, tamanho, tipo, ...extra });
  for (const [id, nome] of [['todos', 'Todos os atletas'], ...atletas]) {
    if (id !== 'todos') add(`personagens/atletas/${id}`, 'personagens', id, `${nome} — atleta inteiro`,
      'O atleta inteiro numa imagem só, colado como recorte. Fica parado (não mexe braços e pernas); as peças abaixo são ignoradas.',
      '256 × 256 px', `${PNG}; pés encostados na base da imagem`, { atleta: id, peca: 'inteiro' });
    for (const p of PECA_IDS) {
      const P = PECAS[p];
      add(`personagens/pecas/${id}-${p}`, 'personagens', id, `${nome} — ${P.nome}`,
        P.desc + (id === 'todos' ? ' Vale para todos os atletas que não tiverem a própria.' : ''),
        P.tamanho, `${PNG}; ${P.encaixe}`, { atleta: id, peca: p });
    }
  }
  add('personagens/bola/bola', 'personagens', 'bola', 'Bola', 'A bola de futevôlei, colada como recorte.', '128 × 128 px', `${PNG}; bola redonda centralizada`, { peca: 'bola' });
  for (const [id, nome, ct] of bairros) {
    add(`cenarios/cts/${id}-arena`, 'cenarios', 'cts', `${ct} (${nome}) — paisagem da arena`,
      'Paisagem do fundo da arena da partida (morros, pedras, prédios), atrás do mar. Substitui os morros desenhados do bairro.',
      '2048 × 512 px', `${PNG}; céu transparente, horizonte na base da imagem`);
    add(`cenarios/bairros/${id}-paisagem`, 'cenarios', 'bairros', `${nome} — paisagem da rua`,
      'Paisagem do fundo da rua do bairro no Modo História, atrás do mar. Substitui os morros e prédios desenhados.',
      '2048 × 512 px', `${PNG}; céu transparente, horizonte na base da imagem`);
  }
  for (const [id, nome, ct] of arenas) add(`cenarios/cts/${id}-arena`, 'cenarios', 'cts', `${ct} (${nome}) — paisagem da arena`,
    'Paisagem do fundo da arena (atrás da areia; nesta arena o mar fica na frente). Substitui o prédio, as árvores e os morros desenhados.',
    '2048 × 512 px', `${PNG}; céu transparente, horizonte na base da imagem`);
  for (const [id, nome] of predios) add(`cenarios/bairros/fachada-${id}`, 'cenarios', 'fachadas', `Fachada — ${nome}`,
    'Frente do prédio na rua do Modo História (parede, janelas, porta e placa). Vale em todos os bairros.', '512 × 384 px', 'PNG ou JPG; a porta no meio da base');
  for (const [id, nome] of interiores) add(`cenarios/interiores/${id}`, 'cenarios', 'interiores', `Interior — ${nome}`,
    'Fundo da tela enquanto o menu do lugar está aberto.', '1280 × 720 px', 'JPG ou PNG, sem transparência');
  add('cenarios/placas/placa-ct', 'cenarios', 'placas', 'Placa do CT', 'A placa redonda "CT" na areia, ao lado da quadrinha.', '128 × 128 px', `${PNG}; placa redonda`);
  // 5.0: texturas da arena e da rua (sem imagem enviada, fica a desenhada pelo jogo; a imagem é esticada
  // para o tamanho da textura original, então mantenha o tamanho sugerido)
  const tex = (sub, id, nome, desc, tamanho, tipo) => add(`cenarios/${sub}/${id}`, 'cenarios', sub, nome, desc, tamanho, tipo);
  tex('arena', 'areia', 'Areia da arena', 'Textura da areia da quadra e da praia nas arenas dos CTs (repete como ladrilho).', '256 × 256 px (ladrilho)', 'PNG ou JPG; as bordas se encaixam umas nas outras');
  tex('arena', 'espuma', 'Espuma do mar', 'Espuma branca na beira da água das arenas (repete ao longo da praia).', '512 × 64 px', PNG);
  tex('arena', 'rede', 'Rede da quadra', 'Rede oficial da quadra das arenas, com a fita de cima.', '1024 × 96 px', PNG);
  tex('arena', 'poste', 'Poste da rede', 'Faixas verde e amarela do poste da rede.', '32 × 256 px', 'PNG ou JPG');
  tex('arena', 'antena', 'Antena da rede', 'Antena listrada vermelha e branca nas pontas da rede.', '16 × 128 px', 'PNG ou JPG');
  tex('arena', 'alambrado', 'Alambrado da arena', 'Tela do CT privado de Jacarepaguá na arena.', '256 × 64 px (repete)', PNG);
  for (const n of ['5', '9', '12']) tex('arena', `placa-posto-${n}`, `Placa do posto ${n}`, `Número do posto na cabine laranja de salva-vidas (${{ 5: 'Copacabana', 9: 'Ipanema', 12: 'Leblon' }[n]}).`, '256 × 76 px', 'PNG ou JPG');
  tex('arena', 'urca2-fachada', 'Urca 2 — fachada do Cassino (ala esquerda)', 'Frente da ala esquerda do Cassino da Urca (4 trios de janelas), na arena Urca 2 (Modo Evento).', '416 × 138 px', 'PNG ou JPG');
  tex('arena', 'urca2-fachada-meio', 'Urca 2 — fachada do Cassino (meio)', 'Frente da parte do meio do Cassino da Urca, a mais avançada na areia (6 janelas longas divididas em duas).', '480 × 154 px', 'PNG ou JPG');
  tex('arena', 'urca2-fachada-direita', 'Urca 2 — fachada do Cassino (ala direita)', 'Frente da ala direita do Cassino da Urca, a menor (3 trios de janelas).', '320 × 138 px', 'PNG ou JPG');
  tex('arena', 'urca2-tela', 'Urca 2 — tela do terraço', 'Gaiola de tela escura no terraço da ala esquerda do Cassino da Urca.', '512 × 96 px', PNG);
  tex('arena', 'nuvem', 'Nuvem', 'Nuvem do céu das arenas (a mesma imagem é usada em vários tamanhos).', '256 × 128 px', PNG);
  tex('arena', 'sol', 'Sol', 'Brilho do sol no céu das arenas.', '128 × 128 px', PNG);
  tex('rua', 'calcadao-ondas', 'Calçadão de ondas', 'Pedras portuguesas pretas e brancas do calçadão (repete ao longo da orla).', '256 × 256 px (ladrilho)', 'PNG ou JPG; as bordas se encaixam umas nas outras');
  tex('rua', 'posto-salva-vidas', 'Posto de salva-vidas (rua)', 'A cabine do posto na areia, na rua de Copacabana e Ipanema.', '128 × 96 px', 'PNG ou JPG');
  tex('rua', 'alambrado-clube', 'Alambrado do clube', 'Tela do CT privado de Jacarepaguá na rua.', '256 × 128 px', PNG);
  tex('rua', 'placa-obras', 'Cavalete de obras', 'Faixa listrada "OBRAS" da Urca enquanto a prefeitura renova o asfalto.', '256 × 32 px', 'PNG ou JPG');
  tex('rua', 'rede-quadrinha', 'Rede da quadrinha do CT', 'Rede da quadra pequena do CT na rua dos bairros.', '256 × 64 px', PNG);
  add('cenarios/placas/placa-onibus', 'cenarios', 'placas', 'Placa do ponto de ônibus', 'A placa redonda do ponto de ônibus na esquina.', '128 × 128 px', `${PNG}; placa redonda`);
  return L;
}

// ---------- imagens ----------
const ROOT = new URL('../../', import.meta.url); // raiz do jogo (funciona no jogo e nos editores)
const cache = new Map(); // arquivo → { img, ok, waits: [] }
// 5.0 desempenho: imagens ainda carregando e quantas já chegaram (as folhas de quadros dos atletas só são feitas com
// tudo carregado e são refeitas se chegar imagem nova — src/render.js)
let pendentes = 0, chegadas = 0;
export const estadoArtes = () => ({ pendentes, chegadas });
export const arteUrl = arquivo => new URL(arquivo, ROOT).href;

function load(arquivo) {
  let c = cache.get(arquivo);
  if (!c) {
    c = { img: new Image(), ok: false, waits: [] };
    c.img.decoding = 'async';
    pendentes++;
    c.img.onload = () => { c.ok = true; pendentes--; chegadas++; for (const f of c.waits.splice(0)) f(c.img); };
    c.img.onerror = () => { console.warn('[artes] não carregou', arquivo); pendentes--; c.waits.length = 0; };
    c.img.src = arteUrl(arquivo);
    cache.set(arquivo, c);
  }
  return c;
}

// a troca ligada de um código (ou null)
export function troca(codigo) {
  const t = (ARTES.trocas || {})[codigo];
  return t && t.arquivo && t.ligado !== false ? t : null;
}
// imagem pronta da troca (ou null; começa a carregar e devolve null enquanto não chega)
export function arte(codigo) {
  const t = troca(codigo);
  if (!t) return null;
  const c = load(t.arquivo);
  return c.ok ? c.img : null;
}
// chama cb(img, troca) quando a imagem do código estiver pronta (na hora, se já estiver)
export function quandoArte(codigo, cb) {
  const t = troca(codigo);
  if (!t) return false;
  const c = load(t.arquivo);
  if (c.ok) cb(c.img, t); else c.waits.push(img => cb(img, t));
  return true;
}
// carrega todas as trocas ligadas (no começo do jogo, para não aparecerem com atraso)
export function preloadArtes() { for (const k of Object.keys(ARTES.trocas || {})) if (troca(k)) load(troca(k).arquivo); }
preloadArtes();

// peças de um atleta (só as que já carregaram): { cabeca: { img, t }, ... } ou null
export function pecasDoAtleta(id) {
  let out = null;
  for (const p of PECA_IDS) {
    const cod = troca(`personagens/pecas/${id}-${p}`) ? `personagens/pecas/${id}-${p}` : `personagens/pecas/todos-${p}`;
    const img = arte(cod);
    if (img) (out ||= {})[p] = { img, t: troca(cod) };
  }
  return out;
}
