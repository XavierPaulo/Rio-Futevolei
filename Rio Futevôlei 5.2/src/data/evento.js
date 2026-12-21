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
//   arena    — CT onde as partidas do evento acontecem (sem escolha no menu): "urca2" = a Urca vista do mar, com o
//              Cassino da Urca (no jogo aparece como "Urca"), ou "copacabana". 5.2: só estas duas existem no Modo
//              Evento (os outros bairros, o Modo História e o Campeonato ficam só no jogo completo)
//   cameras  — 5.0: câmera própria de cada arena no evento (por id da arena): altura da câmera e altura para onde ela
//              olha (m). Na Urca 2 a câmera fica mais baixa e olha mais para cima, para caber o Morro da Urca e o
//              Pão de Açúcar. Arena sem entrada aqui usa a câmera de sempre (src/data/cameras.js).
//   celular  — 5.2: aviso de quem abre o Modo Evento no celular ou tablet (o jogo não abre ali): titulo e texto,
//              e embaixo o mesmo em inglês (tituloIngles e textoIngles; vazio = sem a parte em inglês)
// No Modo Evento: Jogar abre direto o Modo Exibição (sem Campeonato nem História), o menu principal fica sem Atletas,
// o visual é só a Colagem e o formato é sempre 2 contra 2.
export default {
  "nome": "Modo Evento",
  "atletas": ["giulia", "tom", "zefa", "nando"],
  "cursor": "giulia",
  "semConsumiveis": ["anestesico", "tonico"],
  "arena": "urca2",
  "cameras": { "urca2": { "altura": 4.5, "olhar": 3.2 } },
  "celular": {
    "titulo": "Este jogo não funciona no celular ainda.", "texto": "Para jogar, abra no computador.",
    "tituloIngles": "This game does not yet work on mobile.", "textoIngles": "To play, open it on a computer."
  }
};
