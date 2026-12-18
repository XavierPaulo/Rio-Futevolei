// 5.0 Modo Evento: uma versão enxuta do jogo para eventos (estande, feira), aberta pelo endereço do jogo com ?evento
// (http://localhost:8769/?evento), pelo atalho "Abrir Modo Evento.bat" ou pelo hub dos editores. Editado em
// docs/editor-evento.html; o editor regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
// Código em src/evento.js. O jogo normal (sem ?evento) não muda, e as configurações do Modo Evento ficam guardadas
// à parte no navegador (as do jogo normal não são mexidas).
//   nome     — nome mostrado no menu e na aba do navegador
//   atletas  — os únicos atletas do evento (ids de src/art/characters.js), na ordem da grade de seleção; partida
//              sempre 2 × 2, então pelo menos 4
//   cursor   — atleta onde o cursor começa na seleção (só em destaque, sem estar escolhido)
//   semConsumiveis — consumíveis que não existem no evento (ids de src/data/items.js)
// No Modo Evento: Jogar abre direto o Modo Exibição (sem Campeonato nem História), o menu principal fica sem Atletas,
// o visual é só a Colagem e o formato é sempre 2 contra 2.
export default {
  "nome": "Modo Evento",
  "atletas": ["giulia", "tom", "zefa", "nando"],
  "cursor": "giulia",
  "semConsumiveis": ["anestesico", "tonico"]
};
