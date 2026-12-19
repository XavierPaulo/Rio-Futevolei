// 5.0: seres da praia — quem passa pela arena de vez em quando (siri, gaivota, vendedor, banhista, cachorro,
// tartaruga…). Dados puros, editados no editor de seres da praia (docs/editor-praia.html), que regrava o arquivo
// a partir da linha do export: o que vem depois dela é JSON puro. Código em src/scene/beachLife.js.
//
// intervalo  segundos até o próximo aparecer: primeiro = [mín, máx] do primeiro da partida, depois = [mín, máx] dos outros
// seres      um por ser:
//   nome        nome no editor          ligado     false = não aparece
//   emoji       desenho (emoji) quando não há imagem; extra = emoji pequeno no canto (o copo do vendedor)
//   tom / tomForca   cor passada por cima do emoji (o caramelo do cachorro) e a força dela (0 a 1); tom null = sem cor
//   imagem      arte enviada no editor (assets/artes/…) no lugar do emoji. O lado direito do desenho é sempre a frente
//               (o jogo espelha quando o ser anda da direita para a esquerda; os emojis são desenhados espelhados)
//   tamanho     altura do desenho (m)    altura    altura acima da areia (m; a gaivota voa a 6 m)
//   velocidade  m/s                      pulo      quanto sobe e desce enquanto anda (m)
//   rotas       por arena: urca2 = Urca 2 (mar do lado da câmera); padrao = todas as outras arenas.
//               Cada rota: pontos [[x, z], …] em metros (x = comprimento da quadra, rede em x = 0; z = largura,
//               + = lado da câmera), faixa = largura (m) em que o caminho varia a cada passada (sorteio de lado),
//               sentido 'ambos' (sorteia de onde sai) ou 'ida' (sempre do primeiro ao último ponto).
//               Sem rota na arena, o ser não aparece nela. Cada passada sorteia uma das rotas.
// aviao      o avião que puxa a faixa da marca: ligado, primeiro = s até a primeira passagem, intervalo = s entre
//            passagens, velocidade (m/s), tamanho (escala do avião e da faixa; 1,3 = o de sempre) e rotas por arena
//            (urca2 / padrao, como os seres): pontos [[x, z], …], altura (m acima da areia) e sentido.
//            Sem rota na arena, o avião não passa nela.
export default {
  "intervalo": {
    "primeiro": [
      10,
      20
    ],
    "depois": [
      30,
      60
    ]
  },
  "aviao": {
    "ligado": true,
    "primeiro": 12,
    "intervalo": 12,
    "velocidade": 8.9,
    "tamanho": 1.3,
    "rotas": {
      "padrao": [
        {
          "pontos": [
            [
              -80,
              -62
            ],
            [
              80,
              -62
            ]
          ],
          "altura": 4.8,
          "sentido": "ida"
        }
      ],
      "urca2": [
        {
          "pontos": [
            [
              -77,
              -62
            ],
            [
              120,
              -62
            ]
          ],
          "altura": 17,
          "sentido": "ida"
        }
      ]
    }
  },
  "seres": {
    "siri": {
      "nome": "Siri",
      "ligado": true,
      "emoji": "🦀",
      "extra": "",
      "tom": null,
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-siri-1797425191257.png",
      "olha": "direita",
      "tamanho": 0.3,
      "altura": 0.1,
      "velocidade": 1.4,
      "pulo": 0.02,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -9.5
              ],
              [
                30,
                -9.5
              ]
            ],
            "faixa": 3,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -13,
                7
              ],
              [
                13,
                7
              ]
            ],
            "faixa": 1,
            "sentido": "ambos"
          }
        ]
      }
    },
    "gaivota": {
      "nome": "Gaivota",
      "ligado": true,
      "emoji": "🕊️",
      "extra": "",
      "tom": null,
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-gaivota-1797425285482.png",
      "olha": "direita",
      "tamanho": 1,
      "altura": 6,
      "velocidade": 7,
      "pulo": 0.4,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -7
              ],
              [
                30,
                -7
              ]
            ],
            "faixa": 6,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -30,
                -7
              ],
              [
                30,
                -7
              ]
            ],
            "faixa": 6,
            "sentido": "ambos"
          }
        ]
      }
    },
    "vendedor": {
      "nome": "Vendedor ambulante",
      "ligado": true,
      "emoji": "🧑‍🍳",
      "extra": "🥤",
      "tom": null,
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-vendedor-1797425354406.png",
      "olha": "direita",
      "tamanho": 2.25,
      "altura": 1.15,
      "velocidade": 1.2,
      "pulo": 0.06,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -10.5
              ],
              [
                30,
                -10.5
              ]
            ],
            "faixa": 3,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -14,
                8
              ],
              [
                14,
                7
              ]
            ],
            "faixa": 2,
            "sentido": "ambos"
          }
        ]
      }
    },
    "banhista": {
      "nome": "Nadador",
      "ligado": true,
      "emoji": "🏊",
      "extra": "",
      "tom": null,
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-banhista-1797424582101.png",
      "olha": "direita",
      "tamanho": 1.35,
      "altura": 0.2,
      "velocidade": 1.5,
      "pulo": 0.06,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -17.5
              ],
              [
                30,
                -17.5
              ]
            ],
            "faixa": 3,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -12,
                9.5
              ],
              [
                12,
                9.5
              ]
            ],
            "faixa": 0,
            "sentido": "ambos"
          }
        ]
      }
    },
    "cachorro": {
      "nome": "Cachorro caramelo",
      "ligado": true,
      "emoji": "🐕",
      "extra": "",
      "tom": "#d68c3c",
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-cachorro-1797425604614.png",
      "olha": "esquerda",
      "tamanho": 1.1,
      "altura": 0.45,
      "velocidade": 3.2,
      "pulo": 0.52,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -9.5
              ],
              [
                30,
                -9.5
              ]
            ],
            "faixa": 3,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -17,
                -20
              ],
              [
                37.5,
                -15.5
              ]
            ],
            "faixa": 12,
            "sentido": "ambos"
          },
          {
            "pontos": [
              [
                -13.5,
                7
              ],
              [
                13.5,
                7
              ]
            ],
            "faixa": 1,
            "sentido": "ambos"
          }
        ]
      }
    },
    "tartaruga": {
      "nome": "Tartaruga",
      "ligado": true,
      "emoji": "🐢",
      "extra": "",
      "tom": null,
      "tomForca": 0.55,
      "imagem": "assets/artes/praia-tartaruga-1797424728781.png",
      "olha": "direita",
      "tamanho": 0.55,
      "altura": 0.05,
      "velocidade": 0.6,
      "pulo": 0.02,
      "rotas": {
        "padrao": [
          {
            "pontos": [
              [
                -30,
                -20
              ],
              [
                30,
                -20
              ]
            ],
            "faixa": 4,
            "sentido": "ambos"
          }
        ],
        "urca2": [
          {
            "pontos": [
              [
                -12.5,
                8
              ],
              [
                12.5,
                8
              ]
            ],
            "faixa": 2,
            "sentido": "ambos"
          }
        ]
      }
    }
  }
};
