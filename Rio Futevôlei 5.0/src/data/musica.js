// 5.0: música dos menus. A tema toca desde a abertura do jogo (escolha de dispositivo e menu inicial) e segue
// pelos menus até a partida começar, quando some num fade. Editado pelo editor de música
// (docs/editor-musica.html), que regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
//   abertura — a música tema: toca toda vez que o jogo é aberto, até a primeira partida começar.
//              arquivo: caminho a partir da raiz do jogo.
//   menus    — as músicas de depois de uma partida: ao voltar aos menus, uma é sorteada (lista vazia = sem música)
//   volume (0 a 1, volume geral das músicas) · volumeEfeitos (0 a 1, volume geral dos efeitos; 0.6 = o de antes) · fade (segundos para sumir quando aparece o Versus / a partida começa) · repetir (volta ao início se acabar)
//   efeitos  — sons de efeito trocados por arquivo. especialAtaque: toca quando sai um especial de ataque
//              (no lugar do som sintetizado; desligado ou sem arquivo = volta o sintetizado). especialDefesa: o mesmo
//              para o especial de defesa. apitoInicio: no começo da partida e de cada set (o saque só fica liberado depois de
//              esperaSaque segundos); apitoFim: quando a partida termina; apitoPonto: a cada ponto (no ponto final
//              toca só o apito de fim); versus: quando aparece a tela Versus. volume 0 a 1.
//              Os outros (golpe, rede, bolaAreia, carrinho, trocaLado, trocaAtleta, formacao, cargaEspecial, menuCursor,
//              menuNegado, versusImpacto) são os sons sintetizados: sem arquivo (ou desligado) toca o sintetizado.
//   5.0: cada música (abertura e menus) e cada efeito também têm volume (0 a 1) e pan (-1 = esquerda, 0 = centro,
//   1 = direita). Arquivos: MP3, WAV, OGG ou MIDI (.mid, tocado pelo sintetizador de src/midi.js).
//   Editor com tudo isso e envio de arquivo: docs/editor-sons.html (Sons e Músicas).
export default {
  "abertura": {
    "arquivo": "assets/musica/abertura.mp3",
    "ligada": true,
    "volume": 0.6,
    "pan": 0
  },
  "menus": [],
  "volume": 0.7,
  "volumeEfeitos": 0.6,
  "fade": 1.5,
  "repetir": true,
  "efeitos": {
    "especialAtaque": {
      "arquivo": "assets/sons/especialAtaque-1797451518203.mp3",
      "ligada": true,
      "volume": 0.65,
      "pan": 0
    },
    "especialDefesa": {
      "arquivo": "assets/sons/especialDefesa-1797451532017.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0
    },
    "apitoInicio": {
      "arquivo": "assets/sons/apito-inicio.mp3",
      "ligada": true,
      "volume": 1,
      "esperaSaque": 1.5,
      "pan": 0
    },
    "apitoFim": {
      "arquivo": "assets/sons/apito-fim.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0
    },
    "apitoPonto": {
      "arquivo": "assets/sons/apitoPonto-1797451487521.wav",
      "ligada": true,
      "volume": 0.35,
      "pan": 0,
      "variacaoTom": 1
    },
    "versus": {
      "arquivo": "assets/sons/versus.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0
    },
    "golpe": {
      "arquivo": "assets/sons/golpe-1797460641199.wav",
      "ligada": true,
      "volume": 0.75,
      "pan": 0,
      "variacaoTom": 1
    },
    "rede": {
      "arquivo": "assets/sons/rede-1797451861392.wav",
      "ligada": true,
      "volume": 0.45,
      "pan": 0,
      "variacaoTom": 3
    },
    "bolaAreia": {
      "arquivo": "assets/sons/bolaAreia-1797366826494.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0
    },
    "carrinho": {
      "arquivo": "assets/sons/carrinho-1797457429524.wav",
      "ligada": true,
      "volume": 0.6,
      "pan": 0,
      "variacaoTom": 0.5
    },
    "trocaLado": {
      "arquivo": "assets/sons/trocaLado-1797451404446.mp3",
      "ligada": true,
      "volume": 0.25,
      "pan": 0
    },
    "trocaAtleta": {
      "arquivo": "assets/sons/trocaAtleta-1797368965880.wav",
      "ligada": true,
      "volume": 0.4,
      "pan": 0
    },
    "formacao": {
      "arquivo": "assets/sons/formacao-1797451755875.wav",
      "ligada": true,
      "volume": 0.1,
      "pan": 0
    },
    "cargaEspecial": {
      "arquivo": "",
      "ligada": false,
      "volume": 1,
      "pan": 0
    },
    "menuCursor": {
      "arquivo": "assets/sons/menuCursor-1797366610773.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0.3
    },
    "menuNegado": {
      "arquivo": "assets/sons/menuNegado-1797366653726.mp3",
      "ligada": true,
      "volume": 0.55,
      "pan": -0.3
    },
    "versusImpacto": {
      "arquivo": "",
      "ligada": false,
      "volume": 1,
      "pan": 0
    }
  }
};
