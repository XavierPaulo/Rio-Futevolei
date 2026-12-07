// Parâmetros editáveis de cada golpe (2.0) — dados puros, editados no artefato "Editor de golpes".
// 5.0: toda partida usa as bolas de src/data/tilt.js; aqui ficam só os dois saques (saqueForte, saqueColocado).
//
// aim (destino): sempre numa linha reta a partir do jogador, em direção à rede (mesma lateral)
//   dist       distância (m) do jogador até o centro da subárea do meio
//   shape      'circulo' | 'elipse' — formato da área inteira (malha 3×3) e das subáreas
//   w, h       tamanho da área inteira (m), vista da câmera lateral: w = horizontal (ao longo
//              da quadra, rumo à rede / ao fundo) e h = vertical (ao longo da rede). No círculo,
//              w = h = diâmetro
//   precision  nível da tabela PRECISION abaixo que serviu de atalho (o maior lado da área =
//              tamanho do nível) ou 'personalizada'; só um rótulo: o jogo usa w e h
//   noAim      true = o direcional não escolhe subárea (vai sempre na do meio)
//   ownCourt   true = a bola fica no nosso campo (domínios e levantamentos): a linha para a
//              0,45 m da rede em vez de atravessá-la
// traj (trajetória, física em src/engine/trajectory.js): model = um dos modelos físicos,
//   apex = altura máxima (m; o tempo no ar sai da física), launch = velocidade para baixo na
//   saída (m/s, só na cravada), bend = curva lateral (m)
// name = 5.0: nome do golpe no jogo (sem valor = o nome padrão de src/moves.js)

export const PRECISION = {
  perfeita: {"name":"Perfeita","size":2.4},
  alta: {"name":"Alta","size":3.23},
  mediaAlta: {"name":"Média alta","size":4.06},
  media: {"name":"Média","size":4.89},
  mediaBaixa: {"name":"Média baixa","size":5.72},
  baixa: {"name":"Baixa","size":6.56},
  espirrada: {"name":"Espirrada","size":9},
};

export default {
  saqueForte: {"aim":{"dist":16,"precision":"media","shape":"circulo","w":4.89,"h":4.89},"traj":{"apex":3,"model":"topspin"}},
  saqueColocado: {"aim":{"dist":12,"precision":"personalizada","shape":"elipse","w":5,"h":7},"traj":{"apex":2.9,"model":"balao"}},
};
