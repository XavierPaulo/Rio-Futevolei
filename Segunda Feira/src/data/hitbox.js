// Hitbox dos golpes — vale para todos os golpes, jogadores e CPU (editada no Editor de golpes).
//
// A hitbox é uma elipse no chão em volta do ponto de contato do atleta:
//   frente/trás = alcance de cada bola (reach, em src/data/tilt.js; sem valor: controle.mira.alcance da Partida)
//   side        = largura para os lados (m, de cada lado do centro), igual para todos os golpes
// 5.0: a CPU tem a mesma hitbox do jogador em todos os níveis.
export default {
  side: 1.69,
};
