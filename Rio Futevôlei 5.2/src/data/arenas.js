// 5.0: Editor de arena — peças do cenário das arenas movidas, giradas, mudadas de tamanho, removidas ou
// acrescentadas (por enquanto só a Urca 2). Dados puros, editados em docs/editor-arena.html, que regrava o
// arquivo a partir da linha do export: o que vem depois dela é JSON puro. Código em src/scene/copacabana.js
// (registraPeca / aplicaArena). A quadra (linhas, rede, postes e placas) não entra aqui.
//
// <arena>.pecas   só as peças mexidas, por id: x, z = onde fica o meio da peça (m; rede em x = 0, z negativo = fundo),
//                 y = altura (m), giro (graus), escala (1 = tamanho de sempre), removido (true = some da arena)
// <arena>.novos   peças acrescentadas: id, tipo (amendoeira, coqueiro, guarda-sol, cadeira, quiosque, canoa,
//                 canoas, poste, refletor, lixeira, trave, quadra, predio), nome, x, z, y, giro, escala
// cadeiras        5.2: cadeiras de praia (espreguiçadeira de madeira com lona listrada), em TODAS as arenas:
//                 cores = as 6 cores da lona (cada cadeira usa uma), creme = a listra clara, madeira = a armação,
//                 listras = quantas listras a lona tem (de um lado ao outro)
export default {
  "cadeiras": {
    "madeira": "#d9a066",
    "creme": "#fbf6e8",
    "listras": 7,
    "cores": ["#ff5a3c", "#1d5cff", "#19c26b", "#ff5fa2", "#ffd21a", "#3dd5ff"]
  },
  "urca2": {
    "pecas": {
      "coqueiro-8": {
        "x": 74,
        "z": -8,
        "y": 0,
        "giro": 194,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-20": {
        "x": 66,
        "z": -12,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-16": {
        "x": 58,
        "z": -6,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-15": {
        "x": 47,
        "z": -10,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "cadeira-8": {
        "x": 48.1,
        "z": -9.4,
        "y": 0,
        "giro": 103,
        "escala": 1,
        "removido": true
      },
      "coqueiro-6": {
        "x": 44,
        "z": -2,
        "y": 0,
        "giro": 310,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-14": {
        "x": 38,
        "z": -7,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-13": {
        "x": 31,
        "z": -11,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "cadeira-7": {
        "x": 32.1,
        "z": -10.4,
        "y": 0,
        "giro": 57,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-12": {
        "x": 26,
        "z": -5,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "coqueiro-4": {
        "x": 21,
        "z": -13.5,
        "y": 0,
        "giro": 246,
        "escala": 1,
        "removido": true
      },
      "coqueiro-2": {
        "x": 14.8,
        "z": -1.6,
        "y": 0,
        "giro": 5,
        "escala": 1,
        "removido": true
      },
      "guarda-sol-10": {
        "x": 10.2,
        "z": -20.5,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "quadra-1": {
        "x": -3.9,
        "z": -45.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "morro": {
        "x": 10,
        "z": -251.5,
        "y": 0,
        "giro": 0,
        "escala": 1.1
      },
      "cassino": {
        "x": 47,
        "z": -86.5,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "amendoeira-1": {
        "x": -4.5,
        "z": -74,
        "y": -0.7,
        "giro": 0,
        "escala": 1.1
      },
      "mureta-fundo": {
        "x": 76.5,
        "z": -88,
        "y": 0,
        "giro": 3,
        "escala": 1.2
      },
      "amendoeira-4": {
        "x": -86.3,
        "z": -82.1,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "predio-5": {
        "x": -110,
        "z": -100,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "predio-4": {
        "x": -92,
        "z": -94,
        "y": 0,
        "giro": 0,
        "escala": 1,
        "removido": true
      },
      "predio-1": {
        "x": -52.4,
        "z": -70.8,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "amendoeira-3": {
        "x": -45.5,
        "z": -46.1,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "predio-2": {
        "x": -53.1,
        "z": -92.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "predio-3": {
        "x": -41.4,
        "z": -90.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "lixeira-1": {
        "x": -3.1,
        "z": -21.9,
        "y": 0,
        "giro": 62,
        "escala": 1
      }
    },
    "novos": [
      {
        "id": "novo-guardaSol",
        "tipo": "guarda-sol",
        "nome": "Guarda-sol — nova peça 1",
        "x": 25.5,
        "z": -27,
        "y": 0,
        "giro": 38,
        "escala": 1
      },
      {
        "id": "novo-guardaSol",
        "tipo": "guarda-sol",
        "nome": "Guarda-sol — nova peça 2",
        "x": 0,
        "z": -42,
        "y": 0,
        "giro": 0,
        "escala": 1
      }
    ]
  }
};
