// 5.0 Artes: imagens enviadas pelo editor de artes (docs/editor-artes.html) que substituem as artes
// desenhadas por código. Editado pelo editor, que regrava o arquivo a partir da linha do export:
// o que vem depois dela é JSON puro. A lista de artes que dá para trocar (código, nome, descrição,
// tamanho e tipo) fica em src/art/artes.js (catalogoArtes).
//   fotoNasArtes — true: as artes enviadas dos atletas também ganham o acabamento de foto de revista
//                  do Visual Colagem; false: aparecem com as cores do arquivo
//   iconeRosto — 5.2: { atleta: { x, y, escala } } ajuste do rosto no ícone redondo do placar (x, y em px de 96;
//                o rosto deve ficar no centro do círculo). Atleta sem entrada fica como sempre.
//   trocas — { código: { arquivo (caminho a partir da raiz do jogo, em assets/artes/), ligado,
//              escala (1 = tamanho da peça original), x, y (deslocamento em px do desenho de 256 px;
//              no cenário, em metros), giro (graus) } }
export default {
  "fotoNasArtes": true,
  "trocas": {
    "personagens/pecas/tom-cabeca": {
      "arquivo": "assets/artes/tom-cabeca.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-tronco": {
      "arquivo": "assets/artes/tom-tronco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-bracoInteiro": {
      "arquivo": "assets/artes/tom-braco-inteiro.png",
      "ligado": true,
      "escala": 1,
      "x": -16,
      "y": 5,
      "giro": 0
    },
    "personagens/pecas/tom-pernaInteira": {
      "arquivo": "assets/artes/tom-perna-inteira.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-mao": {
      "arquivo": "assets/artes/tom-mao-2.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-pe": {
      "arquivo": "assets/artes/tom-pe.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-pescoco": {
      "arquivo": "assets/artes/tom-pescoco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-cabeca": {
      "arquivo": "assets/artes/giulia-cabeca.png",
      "ligado": true,
      "escala": 1.3,
      "x": -6,
      "y": 8,
      "giro": 0
    },
    "personagens/pecas/giulia-tronco": {
      "arquivo": "assets/artes/giulia-tronco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-bracoInteiro": {
      "arquivo": "assets/artes/giulia-braco-inteiro.png",
      "ligado": true,
      "escala": 1,
      "x": -16,
      "y": 5,
      "giro": 0
    },
    "personagens/pecas/giulia-pernaInteira": {
      "arquivo": "assets/artes/giulia-perna-inteira.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-mao": {
      "arquivo": "assets/artes/giulia-mao-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-maoTras": {
      "arquivo": "assets/artes/giulia-mao.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-pe": {
      "arquivo": "assets/artes/giulia-pe.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-peTras": {
      "arquivo": "assets/artes/giulia-pe-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-pescoco": {
      "arquivo": "assets/artes/giulia-pescoco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-cabeca": {
      "arquivo": "assets/artes/zefa-cabeca.png",
      "ligado": true,
      "escala": 1.15,
      "x": -4,
      "y": 4,
      "giro": 0
    },
    "personagens/pecas/zefa-tronco": {
      "arquivo": "assets/artes/zefa-tronco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-bracoInteiro": {
      "arquivo": "assets/artes/zefa-braco-inteiro.png",
      "ligado": true,
      "escala": 1,
      "x": -16,
      "y": 5,
      "giro": 0
    },
    "personagens/pecas/zefa-pernaInteira": {
      "arquivo": "assets/artes/zefa-perna-inteira.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-mao": {
      "arquivo": "assets/artes/zefa-mao-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-maoTras": {
      "arquivo": "assets/artes/zefa-mao.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-pe": {
      "arquivo": "assets/artes/zefa-pe.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-peTras": {
      "arquivo": "assets/artes/zefa-pe-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/zefa-pescoco": {
      "arquivo": "assets/artes/zefa-pescoco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-maoTras": {
      "arquivo": "assets/artes/tom-mao.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-cabeca": {
      "arquivo": "assets/artes/nando-cabeca.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-pescoco": {
      "arquivo": "assets/artes/nando-pescoco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-tronco": {
      "arquivo": "assets/artes/nando-tronco.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-bracoInteiro": {
      "arquivo": "assets/artes/nando-braco-inteiro.png",
      "ligado": true,
      "escala": 1,
      "x": -16,
      "y": 5,
      "giro": 0
    },
    "personagens/pecas/nando-pernaInteira": {
      "arquivo": "assets/artes/nando-perna-inteira.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-mao": {
      "arquivo": "assets/artes/nando-mao.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-maoTras": {
      "arquivo": "assets/artes/nando-mao-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-pe": {
      "arquivo": "assets/artes/nando-pe.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/nando-peTras": {
      "arquivo": "assets/artes/nando-pe-tras.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/tom-cabecaTriste": {
      "arquivo": "assets/artes/tom-cabeca-triste.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    },
    "personagens/pecas/giulia-cabecaTriste": {
      "arquivo": "assets/artes/giulia-cabeca-triste.png",
      "ligado": true,
      "escala": 1.3,
      "x": -6,
      "y": 8,
      "giro": 0
    },
    "personagens/pecas/zefa-cabecaTriste": {
      "arquivo": "assets/artes/zefa-cabeca-triste.png",
      "ligado": true,
      "escala": 1.15,
      "x": -4,
      "y": 4,
      "giro": 0
    },
    "personagens/pecas/nando-cabecaTriste": {
      "arquivo": "assets/artes/nando-cabeca-triste.png",
      "ligado": true,
      "escala": 1,
      "x": 0,
      "y": 0,
      "giro": 0
    }
  },
  "iconeRosto": {
    "tom": {
      "x": 1.1,
      "y": -8.7,
      "escala": 1
    },
    "giulia": {
      "x": -1.8,
      "y": -17,
      "escala": 0.9
    },
    "zefa": {
      "x": 4,
      "y": -16,
      "escala": 0.89
    },
    "nando": {
      "x": -0.1,
      "y": -8.7,
      "escala": 1
    }
  }
};
