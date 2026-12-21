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
//   5.2: climas — o som de cada clima (chave igual à de src/data/weather.js: chuva, vento, sol), tocado em looping
//   enquanto aquele clima está ativo na partida (dois climas juntos = os dois sons juntos). arquivo, ligada, volume, pan
//   como nos efeitos; passa pelo volume geral dos efeitos. fadeClima = segundos para o som entrar e sair.
//   5.2: master (em cada música, efeito, clima e ambiente): 'ambiente' | 'musica' | 'efeitos' = o master do jogador
//   (Configurações → Áudio) por onde o som passa. masters = o volume padrão de cada master (0 a 1) para quem nunca mexeu.
//   5.2: ambiente — geral (Ambiente geral) e burburinho (Burburinho): em looping em toda partida (não na de fundo dos
//   menus); volume final = volume × porClima.<normal|chuva|vento|sol> (normal = sem clima; dois climas = média).
//   5.2: partida — a rádio das partidas: lista de músicas que tocam durante a partida de verdade (não na de fundo dos menus),
//   sorteadas uma depois da outra (acabou uma, começa outra, sem repetir a que acabou de tocar quando há mais de uma).
//   Cada uma com arquivo, ligada, volume, pan e master como as outras músicas. radio = { ligada (false = sem rádio),
//   intervalo (s de silêncio entre uma música e outra), fade (s para sumir quando a partida acaba) }. Lista vazia = sem rádio.
//   5.2: efeitos.choqueCarrinho — quando os dois parceiros de carrinho se chocam (sem arquivo = som sintetizado).
//   5.2: menusNaPausa — música dos menus na pausa técnica. true: a música dos menus (não a tema) nunca para, só emudece
//   (fade) quando a partida começa e volta num fade na pausa técnica, enquanto a rádio some num fade sem parar (radio.fade);
//   no Pronto! inverte. false = o jeito antigo (a rádio segue na pausa e a música dos menus para quando a partida começa).
export default {
  "abertura": {
    "arquivo": "assets/musica/abertura.mp3",
    "ligada": true,
    "volume": 0.5,
    "pan": 0,
    "master": "musica"
  },
  "menus": [
    {
      "arquivo": "assets/musica/menus1-1797619892885.mp3",
      "ligada": true,
      "volume": 0.8,
      "pan": 0,
      "master": "musica"
    }
  ],
  "partida": [
    {
      "arquivo": "assets/musica/radio1-1797619942976.mp3",
      "ligada": true,
      "volume": 0.3,
      "pan": -0.3,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio2-1797619945872.mp3",
      "ligada": true,
      "volume": 0.3,
      "pan": 0.3,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio3-1797625478150.mp3",
      "ligada": true,
      "volume": 0.3,
      "pan": -0.2,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio4-1797625603101.mp3",
      "ligada": true,
      "volume": 0.3,
      "pan": 0.2,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio5-1797625746685.mp3",
      "ligada": true,
      "volume": 0.4,
      "pan": -0.1,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio6-1797626049377.mp3",
      "ligada": true,
      "volume": 0.4,
      "pan": 0.1,
      "master": "musica"
    },
    {
      "arquivo": "assets/musica/radio7-1797626106686.mp3",
      "ligada": true,
      "volume": 0.4,
      "pan": 0,
      "master": "musica"
    }
  ],
  "radio": {
    "ligada": true,
    "intervalo": 1,
    "fade": 1.5
  },
  "menusNaPausa": false,
  "volume": 0.5,
  "volumeEfeitos": 0.6,
  "fade": 1.5,
  "repetir": true,
  "fadeClima": 1,
  "climas": {
    "chuva": {
      "arquivo": "assets/sons/clima-chuva-1797548767348.wav",
      "ligada": true,
      "volume": 0.2,
      "pan": 0,
      "master": "ambiente"
    },
    "vento": {
      "arquivo": "assets/sons/clima-vento-1797548915219.wav",
      "ligada": true,
      "volume": 0.2,
      "pan": 0,
      "master": "ambiente"
    },
    "sol": {
      "arquivo": "assets/sons/clima-sol-1797548100719.mp3",
      "ligada": true,
      "volume": 0.25,
      "pan": 0,
      "master": "ambiente"
    }
  },
  "ambiente": {
    "geral": {
      "arquivo": "assets/sons/ambiente-geral-1797549083588.wav",
      "ligada": true,
      "volume": 0.7,
      "pan": -0.3,
      "porClima": {
        "normal": 0.5,
        "chuva": 0.7,
        "vento": 1,
        "sol": 0.65
      },
      "master": "ambiente"
    },
    "burburinho": {
      "arquivo": "assets/sons/ambiente-burburinho-1797549293899.wav",
      "ligada": true,
      "volume": 0.35,
      "pan": 0.3,
      "porClima": {
        "normal": 0.8,
        "chuva": 0.15,
        "vento": 0.55,
        "sol": 1
      },
      "master": "ambiente"
    }
  },
  "efeitos": {
    "especialAtaque": {
      "arquivo": "assets/sons/especialAtaque-1797548022001.wav",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "especialDefesa": {
      "arquivo": "assets/sons/especialDefesa-1797451532017.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "apitoInicio": {
      "arquivo": "assets/sons/apito-inicio.mp3",
      "ligada": true,
      "volume": 1,
      "esperaSaque": 0.8,
      "pan": 0,
      "master": "efeitos"
    },
    "apitoFim": {
      "arquivo": "assets/sons/apito-fim.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "apitoPonto": {
      "arquivo": "assets/sons/apitoPonto-1797451487521.wav",
      "ligada": true,
      "volume": 0.35,
      "pan": 0,
      "variacaoTom": 1,
      "master": "efeitos"
    },
    "versus": {
      "arquivo": "assets/sons/versus.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "golpe": {
      "arquivo": "assets/sons/golpe-1797460641199.wav",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "variacaoTom": 1,
      "master": "efeitos"
    },
    "rede": {
      "arquivo": "assets/sons/rede-1797451861392.wav",
      "ligada": true,
      "volume": 0.45,
      "pan": 0,
      "variacaoTom": 3,
      "master": "efeitos"
    },
    "bolaAreia": {
      "arquivo": "assets/sons/bolaAreia-1797366826494.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "carrinho": {
      "arquivo": "assets/sons/carrinho-1797457429524.wav",
      "ligada": true,
      "volume": 0.6,
      "pan": 0,
      "variacaoTom": 0.5,
      "master": "efeitos"
    },
    "choqueCarrinho": {
      "arquivo": "",
      "ligada": false,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "trocaLado": {
      "arquivo": "assets/sons/trocaLado-1797451404446.mp3",
      "ligada": true,
      "volume": 0.25,
      "pan": 0,
      "master": "efeitos"
    },
    "trocaAtleta": {
      "arquivo": "assets/sons/trocaAtleta-1797368965880.wav",
      "ligada": true,
      "volume": 0.4,
      "pan": 0,
      "master": "efeitos"
    },
    "formacao": {
      "arquivo": "assets/sons/formacao-1797451755875.wav",
      "ligada": true,
      "volume": 0.1,
      "pan": 0,
      "master": "efeitos"
    },
    "cargaEspecial": {
      "arquivo": "",
      "ligada": false,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    },
    "menuCursor": {
      "arquivo": "assets/sons/menuCursor-1797366610773.mp3",
      "ligada": true,
      "volume": 1,
      "pan": 0.3,
      "master": "efeitos"
    },
    "menuNegado": {
      "arquivo": "assets/sons/menuNegado-1797366653726.mp3",
      "ligada": true,
      "volume": 0.55,
      "pan": -0.3,
      "master": "efeitos"
    },
    "versusImpacto": {
      "arquivo": "",
      "ligada": false,
      "volume": 1,
      "pan": 0,
      "master": "efeitos"
    }
  },
  "masters": {
    "ambiente": 1,
    "musica": 1,
    "efeitos": 1
  }
};
