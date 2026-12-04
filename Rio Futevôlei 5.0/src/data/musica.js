// 5.0: música dos menus. Toca desde a abertura do jogo (escolha de dispositivo e menu inicial) e segue
// pelos menus até a partida começar, quando some num fade. Editado pelo editor de música
// (docs/editor-musica.html), que regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
//   abertura — a música da primeira vez que o jogo roda neste computador/navegador (depois não toca mais;
//              o editor tem um botão para ouvir de novo). arquivo: caminho a partir da raiz do jogo.
//   menus    — as músicas das outras vezes: uma é sorteada a cada vez que o jogo abre (lista vazia = sem música)
//   volume (0 a 1) · fade (segundos para sumir quando a partida começa) · repetir (volta ao início se acabar)
export default {
  "abertura": {
    "arquivo": "assets/musica/abertura.mp3",
    "ligada": true
  },
  "menus": [],
  "volume": 0.7,
  "fade": 1.5,
  "repetir": true
};
