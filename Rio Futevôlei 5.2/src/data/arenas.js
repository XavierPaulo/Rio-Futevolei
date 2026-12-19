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
// pausaSaida      5.2: pausa técnica no guarda-sol — antes de ir para as cadeiras, cada dupla sai da quadra pela frente
//                 (para o lado da câmera) até o spot da sua equipe, sem atravessar a rede: esquerda = a equipe que está
//                 jogando do lado esquerdo, direita = a do lado direito; x, z = meio do spot (m), raio = tamanho do spot
//                 (m). Dentro do spot são sorteados dois pontos bem separados (um em cada ponta de um diâmetro, a 75% do
//                 raio), um para cada atleta da dupla. padrao = todas as arenas; <arena> (ex.: urca2) = só nela
export default {
  "pausaSaida": {
    "padrao": {
      "esquerda": {
        "x": -3.2,
        "z": 6.6,
        "raio": 1.2
      },
      "direita": {
        "x": 3.2,
        "z": 6.6,
        "raio": 1.2
      }
    },
    "urca2": {
      "esquerda": {
        "x": -3.2,
        "z": 6.6,
        "raio": 1.2
      },
      "direita": {
        "x": 3.2,
        "z": 6.6,
        "raio": 1.2
      }
    }
  },
  "cadeiras": {
    "madeira": "#d9a066",
    "creme": "#fbf6e8",
    "listras": 7,
    "cores": [
      "#ff5a3c",
      "#1d5cff",
      "#19c26b",
      "#ff5fa2",
      "#ffd21a",
      "#3dd5ff"
    ]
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
        "x": -15.9,
        "z": -50.7,
        "y": 0,
        "giro": 62,
        "escala": 1
      },
      "cadeira-6": {
        "x": 15.1,
        "z": -11.4,
        "y": 0,
        "giro": -159,
        "escala": 1
      },
      "cadeira-2": {
        "x": -10.5,
        "z": -12.4,
        "y": 0,
        "giro": -59,
        "escala": 1
      },
      "guarda-sol-17": {
        "x": -6,
        "z": -17.4,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "cadeira-9": {
        "x": -5.3,
        "z": -18.7,
        "y": 0,
        "giro": -47,
        "escala": 1
      },
      "guarda-sol-3": {
        "x": -9.4,
        "z": -11.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      "lixeira-2": {
        "x": -16.2,
        "z": -72.1,
        "y": 0,
        "giro": 0,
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
      },
      {
        "id": "novo-cadeiraDePraia",
        "tipo": "cadeira",
        "nome": "Cadeira de praia — nova peça 1",
        "x": 5.2,
        "z": -14.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      {
        "id": "novo-cadeiraDePraia",
        "tipo": "cadeira",
        "nome": "Cadeira de praia — nova peça 2",
        "x": 11.6,
        "z": -15.6,
        "y": 0,
        "giro": 0,
        "escala": 1
      },
      {
        "id": "novo-cadeiraDePraia",
        "tipo": "cadeira",
        "nome": "Cadeira de praia — nova peça 2",
        "x": 21.8,
        "z": -21.7,
        "y": 0,
        "giro": 0,
        "escala": 1
      }
    ]
  }
};
