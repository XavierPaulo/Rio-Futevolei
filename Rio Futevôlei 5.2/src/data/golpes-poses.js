// 5.0 Movimentos: keyframes das poses dos golpes e das outras animações (o movimento do corpo), editados em docs/editor-movimentos.html.
// O editor regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro. Vale para todos os
// atletas e todos os estilos de arte. Código em src/art/keyframes.js (interpolação) e src/art/poses.js (uso no jogo).
// Gerado a partir das fórmulas originais por tools/converter-golpes-keyframes.mjs.
//   ligado  — false: o jogo volta às fórmulas originais dos golpes (src/art/poses.js), sem apagar os keyframes
//   golpes  — { anim: { curva, golpe, prep, prepAr } } (anim: kick chute · poke toque · thigh coxa · chest peito ·
//             shoulder ombro · header cabeça · shark · bicicleta · sarrada · escorpiao · meia meia-bicicleta)
//   curva   — suave (cúbica que passa pelos keyframes sem passar do valor deles) | linear
//   golpe   — keyframes do golpe: t 0 = soltou o botão … 1 = fim (swingTotal de src/config.js)
//   prep    — keyframes da preparação (segurando o botão): t 0 = sem preparação … 1 = pronto (no jogo começa em 0,35)
//   prepAr  — só o shark: preparação no ar (prep = no chão)
//   animacoes — as outras animações do corpo: { id: { curva, duracao, keys } } (ids e nomes em src/art/poses.js → ANIMACOES)
//             parado · correndo · correndoTras (de costas) · noAr · comemorando · triste · carrinho · caidoFrente ·
//             caidoCostas · levantando (de joelhos até de pé) · cambaleio (empurrado pelo especial)
//             As que repetem (todas menos levantando e cambaleio) emendam o fim no começo: keyframes de t 0 até antes do 1.
//             duracao — s de uma volta (só nas que repetem no tempo; correndo segue as passadas; levantando e cambaleio
//             duram o tempo do estado no jogo)
//   keyframe — { t, rootX, rootY (px no desenho de 256 px; y + = para baixo), bodyRot, torso, neck,
//             legF/legB { hip, knee }, armF/armB { sh, el } (graus; membros 0 = para baixo, + = para a frente),
//             armF/armB { dx, dy } (px: deslocamento do ombro; o ombro também acompanha o pescoço; falta = 0),
//             face (smile|focus|shout|happy|sad|dizzy: vale do keyframe até o próximo) }
export default {
  "ligado": true,
  "golpes": {
    "kick": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 5,
            "dy": 2,
            "sh": -46,
            "el": 42
          },
          "armB": {
            "dx": -4,
            "dy": 2,
            "sh": 13,
            "el": 23
          },
          "face": "smile"
        },
        {
          "t": 0.205,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -9,
          "neck": 0,
          "legF": {
            "hip": -23,
            "knee": 59
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 3.5,
            "dy": 0,
            "sh": -47,
            "el": 70
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -63,
            "el": 23
          },
          "face": "smile"
        },
        {
          "t": 0.275,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -11,
          "neck": 0,
          "legF": {
            "hip": -11,
            "knee": 58
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 7,
            "dy": 0,
            "sh": -43,
            "el": 49
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -22,
            "el": 23
          },
          "face": "shout"
        },
        {
          "t": 0.405,
          "rootX": 0,
          "rootY": 11.5,
          "bodyRot": 0,
          "torso": -13,
          "neck": 0,
          "legF": {
            "hip": 38,
            "knee": 64
          },
          "legB": {
            "hip": 7,
            "knee": 71
          },
          "armF": {
            "dx": 5.5,
            "dy": -1,
            "sh": -47,
            "el": 44
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 18,
            "el": 23
          },
          "face": "shout"
        },
        {
          "t": 0.55,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -14,
          "neck": 0,
          "legF": {
            "hip": 80,
            "knee": 0
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 4,
            "dy": -2,
            "sh": -51,
            "el": 53
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 31,
            "el": 23
          },
          "face": "smile"
        },
        {
          "t": 0.665,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -12,
          "neck": 0,
          "legF": {
            "hip": 64,
            "knee": 4
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 4.5,
            "dy": -1.5,
            "sh": -47,
            "el": 45
          },
          "armB": {
            "dx": -1.5,
            "dy": 2,
            "sh": 14,
            "el": 61
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 17
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 5.5,
            "dy": 1.5,
            "sh": -42,
            "el": 63
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 16,
            "el": 38
          },
          "face": "smile"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 6,
            "knee": 0
          },
          "armF": {
            "dx": 9,
            "dy": 0,
            "sh": 0,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 0,
            "el": 23
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -13,
          "neck": 0,
          "legF": {
            "hip": 28,
            "knee": 77
          },
          "legB": {
            "hip": 6,
            "knee": 26
          },
          "armF": {
            "dx": 9.5,
            "dy": 0,
            "sh": 18,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -27,
            "el": 23
          },
          "face": "focus"
        }
      ]
    },
    "poke": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "sh": -36,
            "el": 53,
            "dx": 6.5,
            "dy": 2
          },
          "armB": {
            "sh": 9,
            "el": 23,
            "dx": 1,
            "dy": 1.5
          },
          "face": "smile"
        },
        {
          "t": 0.135,
          "rootX": 0,
          "rootY": 5.5,
          "bodyRot": 0,
          "torso": 0,
          "neck": -5,
          "legF": {
            "hip": 9,
            "knee": 31
          },
          "legB": {
            "hip": 1,
            "knee": 37
          },
          "armF": {
            "dx": 6.5,
            "dy": 2,
            "sh": -36,
            "el": 53
          },
          "armB": {
            "dx": 1,
            "dy": 1.5,
            "sh": 9,
            "el": 23
          },
          "face": "smile"
        },
        {
          "t": 0.385,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -9,
          "neck": 21,
          "legF": {
            "hip": 72,
            "knee": 46
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 10,
            "dy": 0.5,
            "sh": 69,
            "el": 74
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -71,
            "el": 63
          },
          "face": "smile"
        },
        {
          "t": 0.55,
          "rootX": 0.5,
          "rootY": 11.5,
          "bodyRot": 0,
          "torso": -9,
          "neck": 38,
          "legF": {
            "hip": 99,
            "knee": 76
          },
          "legB": {
            "hip": 15,
            "knee": 81
          },
          "armF": {
            "sh": 33,
            "el": 128,
            "dx": 10,
            "dy": 0.5
          },
          "armB": {
            "sh": -71,
            "el": 63
          },
          "face": "smile"
        },
        {
          "t": 0.845,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 12,
          "neck": -13,
          "legF": {
            "hip": 55,
            "knee": 46
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 10,
            "dy": 0.5,
            "sh": 40,
            "el": 74
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -64,
            "el": 44
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": -9,
            "knee": 20
          },
          "armF": {
            "dx": 6.5,
            "dy": 2,
            "sh": -36,
            "el": 53
          },
          "armB": {
            "dx": 1,
            "dy": 1.5,
            "sh": 9,
            "el": 23
          },
          "face": "smile"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": -6,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 52,
            "dx": 8.5,
            "dy": 0
          },
          "armB": {
            "sh": 0,
            "el": 52
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 2,
          "bodyRot": 0,
          "torso": 7,
          "neck": 0,
          "legF": {
            "hip": 34,
            "knee": 66
          },
          "legB": {
            "hip": -6,
            "knee": 20
          },
          "armF": {
            "sh": 40,
            "el": 52
          },
          "armB": {
            "sh": -40,
            "el": 52
          },
          "face": "focus"
        }
      ]
    },
    "thigh": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 6,
            "knee": 11
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 4,
            "el": 39,
            "dx": 10.5,
            "dy": 2
          },
          "armB": {
            "sh": -52,
            "el": 34
          },
          "face": "smile"
        },
        {
          "t": 0.205,
          "rootX": 0,
          "rootY": 2,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 57,
            "knee": 70
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 52,
            "el": 34,
            "dx": 9.5,
            "dy": 0.5
          },
          "armB": {
            "sh": -52,
            "el": 60
          },
          "face": "shout"
        },
        {
          "t": 0.385,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -8,
          "neck": 0,
          "legF": {
            "hip": 86,
            "knee": 103
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 52,
            "el": 34,
            "dx": 10,
            "dy": 0
          },
          "armB": {
            "sh": -52,
            "el": 34
          },
          "face": "shout"
        },
        {
          "t": 0.475,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -9,
          "neck": 0,
          "legF": {
            "hip": 91,
            "knee": 109
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 52,
            "el": 34,
            "dx": 9.5,
            "dy": -0.5
          },
          "armB": {
            "sh": -52,
            "el": 34
          },
          "face": "shout"
        },
        {
          "t": 0.6,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -8,
          "neck": 0,
          "legF": {
            "hip": 87,
            "knee": 104
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 52,
            "el": 34,
            "dx": 10.5,
            "dy": -0.5
          },
          "armB": {
            "sh": -52,
            "el": 34
          },
          "face": "smile"
        },
        {
          "t": 0.9,
          "rootX": 0,
          "rootY": 1,
          "bodyRot": 0,
          "torso": -3,
          "neck": 0,
          "legF": {
            "hip": 32,
            "knee": 42
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 19,
            "el": 34,
            "dx": 10.5,
            "dy": 1
          },
          "armB": {
            "sh": 4,
            "el": 11
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 6,
            "knee": 11
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": -9,
            "el": 34,
            "dx": 9.5,
            "dy": 1
          },
          "armB": {
            "sh": -24,
            "el": 17
          },
          "face": "smile"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": -6,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 34,
            "dx": 9.5,
            "dy": 0
          },
          "armB": {
            "sh": 0,
            "el": 34
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 2,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 52,
            "knee": 74
          },
          "legB": {
            "hip": -6,
            "knee": 17
          },
          "armF": {
            "sh": 46,
            "el": 34
          },
          "armB": {
            "sh": -46,
            "el": 34
          },
          "face": "focus"
        }
      ]
    },
    "chest": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 26,
            "knee": 40
          },
          "legB": {
            "hip": -6,
            "knee": 34
          },
          "armF": {
            "sh": -52,
            "el": 34,
            "dx": 7,
            "dy": -1
          },
          "armB": {
            "sh": -69,
            "el": 34
          },
          "face": "smile"
        },
        {
          "t": 0.37,
          "rootX": 0,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -19,
          "neck": 9,
          "legF": {
            "hip": 26,
            "knee": 64
          },
          "legB": {
            "hip": -6,
            "knee": 45
          },
          "armF": {
            "sh": -52,
            "el": 34,
            "dx": 5,
            "dy": -2.5
          },
          "armB": {
            "sh": -69,
            "el": 34
          },
          "face": "shout"
        },
        {
          "t": 0.525,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -29,
          "neck": 32,
          "legF": {
            "hip": 26,
            "knee": 40
          },
          "legB": {
            "hip": -6,
            "knee": 34
          },
          "armF": {
            "sh": -41,
            "el": 74,
            "dx": 4.5,
            "dy": -5.5
          },
          "armB": {
            "sh": -57,
            "el": 69
          },
          "face": "shout"
        },
        {
          "t": 0.6,
          "rootX": 6,
          "rootY": -6,
          "bodyRot": 0,
          "torso": -20,
          "neck": -11,
          "legF": {
            "hip": 26,
            "knee": 40
          },
          "legB": {
            "hip": -6,
            "knee": 34
          },
          "armF": {
            "sh": -52,
            "el": 34,
            "dx": 4,
            "dy": -4
          },
          "armB": {
            "sh": -69,
            "el": 27
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 26,
            "knee": 40
          },
          "legB": {
            "hip": -6,
            "knee": 34
          },
          "armF": {
            "sh": -52,
            "el": 34,
            "dx": 5,
            "dy": 0
          },
          "armB": {
            "sh": -69,
            "el": 34
          },
          "face": "smile"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": -9,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 7,
          "bodyRot": 0,
          "torso": -28,
          "neck": 16,
          "legF": {
            "hip": 23,
            "knee": 43
          },
          "legB": {
            "hip": -9,
            "knee": 37
          },
          "armF": {
            "sh": -69,
            "el": 17
          },
          "armB": {
            "sh": -92,
            "el": 17
          },
          "face": "focus"
        }
      ]
    },
    "shoulder": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 20,
            "knee": 29
          },
          "legB": {
            "hip": -17,
            "knee": 23
          },
          "armF": {
            "sh": -11,
            "el": 11,
            "dx": 8,
            "dy": -1
          },
          "armB": {
            "sh": -47,
            "el": 29
          },
          "face": "smile"
        },
        {
          "t": 0.315,
          "rootX": -2,
          "rootY": 4.5,
          "bodyRot": -7,
          "torso": 10,
          "neck": 0,
          "legF": {
            "hip": 28,
            "knee": 65
          },
          "legB": {
            "hip": -6,
            "knee": 57
          },
          "armF": {
            "sh": -11,
            "el": 131,
            "dx": 10,
            "dy": 2
          },
          "armB": {
            "sh": -74,
            "el": 66
          },
          "face": "shout"
        },
        {
          "t": 0.485,
          "rootX": -2,
          "rootY": 6.5,
          "bodyRot": -7,
          "torso": 10,
          "neck": 0,
          "legF": {
            "hip": 36,
            "knee": 73
          },
          "legB": {
            "hip": 8,
            "knee": 72
          },
          "armF": {
            "dx": 10,
            "dy": 2,
            "sh": -11,
            "el": 116
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -48,
            "el": 103
          },
          "face": "shout"
        },
        {
          "t": 0.6,
          "rootX": -0.5,
          "rootY": -5.5,
          "bodyRot": -11,
          "torso": 6,
          "neck": 0,
          "legF": {
            "hip": 20,
            "knee": 29
          },
          "legB": {
            "hip": -17,
            "knee": 23
          },
          "armF": {
            "sh": -11,
            "el": 149,
            "dx": 10,
            "dy": -3
          },
          "armB": {
            "sh": 13,
            "el": 75,
            "dx": -3,
            "dy": 1.5
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 20,
            "knee": 29
          },
          "legB": {
            "hip": -17,
            "knee": 23
          },
          "armF": {
            "sh": -24,
            "el": 80,
            "dx": 6.5,
            "dy": 1
          },
          "armB": {
            "sh": -30,
            "el": 25
          },
          "face": "smile"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 11
          },
          "armB": {
            "sh": 0,
            "el": 29
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 5,
          "bodyRot": -17,
          "torso": 18,
          "neck": 0,
          "legF": {
            "hip": 20,
            "knee": 32
          },
          "legB": {
            "hip": -17,
            "knee": 29
          },
          "armF": {
            "sh": -23,
            "el": 11
          },
          "armB": {
            "sh": -92,
            "el": 29
          },
          "face": "focus"
        }
      ]
    },
    "header": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "smile"
        },
        {
          "t": 0.255,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -11,
          "neck": -24,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.3,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -13,
          "neck": -29,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.32,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -10,
          "neck": -22,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.405,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 2,
          "neck": 4,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.455,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 9,
          "neck": 20,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.5,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 15,
          "neck": 34,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 15,
          "neck": 34,
          "legF": {
            "hip": 34,
            "knee": 69
          },
          "legB": {
            "hip": 6,
            "knee": 63
          },
          "armF": {
            "sh": 80,
            "el": 17
          },
          "armB": {
            "sh": -80,
            "el": 17
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 3,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 8,
          "bodyRot": 0,
          "torso": -11,
          "neck": -37,
          "legF": {
            "hip": 29,
            "knee": 60
          },
          "legB": {
            "hip": 3,
            "knee": 54
          },
          "armF": {
            "sh": 92,
            "el": 17
          },
          "armB": {
            "sh": -92,
            "el": 17
          },
          "face": "focus"
        }
      ]
    },
    "shark": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -26,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 100,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": 106,
            "el": 23,
            "dx": 9.5,
            "dy": -3
          },
          "armB": {
            "sh": -40,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.18,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -58,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 97,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": 73,
            "el": 23,
            "dx": 10,
            "dy": -1
          },
          "armB": {
            "sh": -46,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.3,
          "rootX": -9.5,
          "rootY": 0,
          "bodyRot": -80,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 95,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": 52,
            "el": 23,
            "dx": 10.5,
            "dy": -0.5
          },
          "armB": {
            "sh": -36,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.34,
          "rootX": -10,
          "rootY": 0,
          "bodyRot": -86,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 84,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": 39,
            "el": 23,
            "dx": 10.5,
            "dy": 0.5
          },
          "armB": {
            "sh": -27,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.465,
          "rootX": -6.5,
          "rootY": 0,
          "bodyRot": -103,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 53,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": -1,
            "el": 23,
            "dx": 9,
            "dy": 0.5
          },
          "armB": {
            "sh": 0,
            "el": 23
          },
          "face": "shout"
        },
        {
          "t": 0.515,
          "rootX": -1.5,
          "rootY": 4,
          "bodyRot": -110,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 40,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": -17,
            "el": 23,
            "dx": 8,
            "dy": 2
          },
          "armB": {
            "sh": 5,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.525,
          "rootX": -0.5,
          "rootY": 5,
          "bodyRot": -112,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 37,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "dx": 8,
            "dy": 1.5,
            "sh": -21,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 7,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.55,
          "rootX": 0,
          "rootY": 6.5,
          "bodyRot": -115,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 32,
            "knee": 3
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": -29,
            "el": 23,
            "dx": 8.5,
            "dy": 2.5
          },
          "armB": {
            "sh": -7,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 0.72,
          "rootX": 0,
          "rootY": 6.5,
          "bodyRot": -125,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": 14,
            "knee": 30
          },
          "legB": {
            "hip": 40,
            "knee": 80
          },
          "armF": {
            "sh": -39,
            "el": 23,
            "dx": 6.5,
            "dy": 0.5
          },
          "armB": {
            "sh": -54,
            "el": 6
          },
          "face": "shout"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -143,
          "torso": -9,
          "neck": 26,
          "legF": {
            "hip": -14,
            "knee": 38
          },
          "legB": {
            "hip": 40,
            "knee": 105
          },
          "armF": {
            "sh": -57,
            "el": 23,
            "dx": 4,
            "dy": -2.5
          },
          "armB": {
            "sh": -93,
            "el": 21
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 29
          },
          "armB": {
            "sh": 0,
            "el": 29
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 12,
          "bodyRot": 0,
          "torso": 10,
          "neck": 0,
          "legF": {
            "hip": 37,
            "knee": 66
          },
          "legB": {
            "hip": -54,
            "knee": 9
          },
          "armF": {
            "sh": 52,
            "el": 29
          },
          "armB": {
            "sh": -40,
            "el": 29
          },
          "face": "focus"
        }
      ],
      "prepAr": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": -11,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 23
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -20,
          "torso": -17,
          "neck": 0,
          "legF": {
            "hip": 100,
            "knee": 103
          },
          "legB": {
            "hip": -11,
            "knee": 52
          },
          "armF": {
            "sh": 160,
            "el": 17
          },
          "armB": {
            "sh": 143,
            "el": 23
          },
          "face": "focus"
        }
      ]
    },
    "bicicleta": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 23,
            "knee": 46
          },
          "legB": {
            "hip": 126,
            "knee": 11
          },
          "armF": {
            "sh": 115,
            "el": 11,
            "dx": 11,
            "dy": -0.5
          },
          "armB": {
            "sh": -115,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -35,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 23,
            "knee": 46
          },
          "legB": {
            "hip": 11,
            "knee": 11
          },
          "armF": {
            "dx": 10.5,
            "dy": 2,
            "sh": 71,
            "el": 11
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -115,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.34,
          "rootX": -1,
          "rootY": 68.5,
          "bodyRot": -155,
          "torso": 78,
          "neck": 41,
          "legF": {
            "hip": -166,
            "knee": 3
          },
          "legB": {
            "hip": -108,
            "knee": 13
          },
          "armF": {
            "dx": 7,
            "dy": 3.5,
            "sh": -172,
            "el": 11
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -127,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.45,
          "rootX": -1,
          "rootY": 68.5,
          "bodyRot": -155,
          "torso": 78,
          "neck": 41,
          "legF": {
            "hip": -166,
            "knee": 3
          },
          "legB": {
            "hip": -3,
            "knee": 13
          },
          "armF": {
            "dx": 7,
            "dy": 3.5,
            "sh": -172,
            "el": 11
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -127,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 71,
          "bodyRot": -155,
          "torso": 89,
          "neck": 37,
          "legF": {
            "hip": -155,
            "knee": 26
          },
          "legB": {
            "hip": -18,
            "knee": 45
          },
          "armF": {
            "sh": -165,
            "el": 11,
            "dx": 7,
            "dy": 3.5
          },
          "armB": {
            "sh": -121,
            "el": 40
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -43,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 69,
            "knee": 86
          },
          "legB": {
            "hip": 97,
            "knee": 69
          },
          "armF": {
            "sh": 138,
            "el": 17
          },
          "armB": {
            "sh": -138,
            "el": 17
          },
          "face": "focus"
        }
      ]
    },
    "sarrada": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 1,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17,
            "dx": 10,
            "dy": -0.5
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.14,
          "rootX": 8,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -21,
          "neck": 12,
          "legF": {
            "hip": 19,
            "knee": 35
          },
          "legB": {
            "hip": -19,
            "knee": 31
          },
          "armF": {
            "sh": -23,
            "el": 17,
            "dx": 7.5,
            "dy": -0.5
          },
          "armB": {
            "sh": -48,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.21,
          "rootX": 9.5,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -24,
          "neck": 14,
          "legF": {
            "hip": 23,
            "knee": 41
          },
          "legB": {
            "hip": -23,
            "knee": 36
          },
          "armF": {
            "sh": -33,
            "el": 17,
            "dx": 5,
            "dy": 1.5
          },
          "armB": {
            "sh": -36,
            "el": 17,
            "dx": -3.5,
            "dy": 1.5
          },
          "face": "shout"
        },
        {
          "t": 0.295,
          "rootX": 12,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -32,
          "neck": 17,
          "legF": {
            "hip": 29,
            "knee": 52
          },
          "legB": {
            "hip": -29,
            "knee": 46
          },
          "armF": {
            "sh": -34,
            "el": 17,
            "dx": 4,
            "dy": -1
          },
          "armB": {
            "sh": -43,
            "el": 17,
            "dx": -4,
            "dy": 1
          },
          "face": "shout"
        },
        {
          "t": 0.31,
          "rootX": 12,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -35,
          "neck": 12,
          "legF": {
            "hip": 29,
            "knee": 52
          },
          "legB": {
            "hip": -29,
            "knee": 46
          },
          "armF": {
            "dx": 6.5,
            "dy": -2,
            "sh": -40,
            "el": 17
          },
          "armB": {
            "dx": -3.5,
            "dy": 1,
            "sh": -59,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.385,
          "rootX": 11,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -33,
          "neck": 16,
          "legF": {
            "hip": 26,
            "knee": 53
          },
          "legB": {
            "hip": -26,
            "knee": 41
          },
          "armF": {
            "sh": -47,
            "el": 17,
            "dx": 6,
            "dy": -2.5
          },
          "armB": {
            "sh": -83,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.485,
          "rootX": 8,
          "rootY": -6,
          "bodyRot": 0,
          "torso": -18,
          "neck": 10,
          "legF": {
            "hip": 16,
            "knee": 29
          },
          "legB": {
            "hip": -16,
            "knee": 26
          },
          "armF": {
            "sh": -44,
            "el": 17,
            "dx": 4,
            "dy": -1
          },
          "armB": {
            "sh": -73,
            "el": 17
          },
          "face": "shout"
        },
        {
          "t": 0.56,
          "rootX": 2.5,
          "rootY": -5.5,
          "bodyRot": 0,
          "torso": -7,
          "neck": 4,
          "legF": {
            "hip": 6,
            "knee": 37
          },
          "legB": {
            "hip": -6,
            "knee": 32
          },
          "armF": {
            "sh": -30,
            "el": 33,
            "dx": 6.5,
            "dy": 0
          },
          "armB": {
            "sh": -55,
            "el": 16
          },
          "face": "shout"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": -31,
            "el": 33,
            "dx": 9,
            "dy": 1
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 0,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 57
          },
          "armB": {
            "sh": 0,
            "el": 57
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": -6,
          "rootY": 8,
          "bodyRot": 0,
          "torso": 17,
          "neck": 0,
          "legF": {
            "hip": 23,
            "knee": 52
          },
          "legB": {
            "hip": -23,
            "knee": 52
          },
          "armF": {
            "sh": 69,
            "el": 57
          },
          "armB": {
            "sh": -69,
            "el": 57
          },
          "face": "focus"
        }
      ]
    },
    "escorpiao": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 0,
            "knee": 0
          },
          "armF": {
            "sh": 74,
            "el": 11,
            "dx": 9.5,
            "dy": 2
          },
          "armB": {
            "sh": 57,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.255,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 35,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": -79,
            "knee": 40
          },
          "legB": {
            "hip": -33,
            "knee": 66
          },
          "armF": {
            "sh": 74,
            "el": 11,
            "dx": 12,
            "dy": 2
          },
          "armB": {
            "sh": 57,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.265,
          "rootX": 1,
          "rootY": 6.5,
          "bodyRot": 36,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": -95,
            "knee": 42
          },
          "legB": {
            "hip": -66,
            "knee": 34
          },
          "armF": {
            "dx": 10.5,
            "dy": 2,
            "sh": 74,
            "el": 11
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 57,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.35,
          "rootX": 3,
          "rootY": 16.5,
          "bodyRot": 48,
          "torso": 7,
          "neck": -7,
          "legF": {
            "hip": -75,
            "knee": 55
          },
          "legB": {
            "hip": -60,
            "knee": 45
          },
          "armF": {
            "sh": 74,
            "el": 11,
            "dx": 10.5,
            "dy": 0.5
          },
          "armB": {
            "sh": 57,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.4,
          "rootX": 4.5,
          "rootY": 16.5,
          "bodyRot": 54,
          "torso": 34,
          "neck": -48,
          "legF": {
            "hip": -85,
            "knee": 63
          },
          "legB": {
            "hip": -69,
            "knee": 52
          },
          "armF": {
            "sh": 98,
            "el": 11,
            "dx": 9.5,
            "dy": 2.5
          },
          "armB": {
            "sh": 110,
            "el": 11
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": 10,
          "rootY": 54,
          "bodyRot": 54,
          "torso": 34,
          "neck": -48,
          "legF": {
            "hip": -44,
            "knee": 41
          },
          "legB": {
            "hip": -27,
            "knee": 40
          },
          "armF": {
            "dx": 9.5,
            "dy": 2.5,
            "sh": 128,
            "el": 11
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 134,
            "el": 11
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": 11,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 20,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": -57,
            "knee": 69
          },
          "legB": {
            "hip": 11,
            "knee": 46
          },
          "armF": {
            "sh": 86,
            "el": 17
          },
          "armB": {
            "sh": -86,
            "el": 17
          },
          "face": "focus"
        }
      ]
    },
    "meia": {
      "curva": "suave",
      "golpe": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 23,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 34
          },
          "armF": {
            "sh": 109,
            "el": 11,
            "dx": 10,
            "dy": -1.5
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.26,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -52,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 97,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 34
          },
          "armF": {
            "sh": 109,
            "el": 11,
            "dx": 9,
            "dy": 1
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.33,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -66,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 117,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 34
          },
          "armF": {
            "sh": 109,
            "el": 11,
            "dx": 10,
            "dy": 0.5
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.375,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -75,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 130,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 34
          },
          "armF": {
            "sh": 109,
            "el": 11,
            "dx": 12,
            "dy": -0.5
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.4,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -80,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 138,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 109
          },
          "armF": {
            "sh": 141,
            "el": 41,
            "dx": 12
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 1,
          "rootX": 0.5,
          "rootY": 30,
          "bodyRot": -80,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 138,
            "knee": 6
          },
          "legB": {
            "hip": -11,
            "knee": 71
          },
          "armF": {
            "sh": 109,
            "el": 11,
            "dx": 10
          },
          "armB": {
            "sh": -109,
            "el": 11
          },
          "face": "shout"
        }
      ],
      "prep": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 0
          },
          "legB": {
            "hip": -11,
            "knee": 0
          },
          "armF": {
            "sh": 0,
            "el": 17
          },
          "armB": {
            "sh": 0,
            "el": 17
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": -26,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 74,
            "knee": 72
          },
          "legB": {
            "hip": -11,
            "knee": 40
          },
          "armF": {
            "sh": 115,
            "el": 17
          },
          "armB": {
            "sh": -115,
            "el": 17
          },
          "face": "focus"
        }
      ]
    }
  },
  "animacoes": {
    "sentado": {
      "curva": "suave",
      "duracao": 3,
      "keys": [
        {
          "t": 0,
          "rootX": -4,
          "rootY": 20,
          "bodyRot": 0,
          "torso": -14,
          "neck": 4,
          "legF": {
            "hip": 82,
            "knee": 70
          },
          "legB": {
            "hip": 74,
            "knee": 78
          },
          "armF": {
            "dx": 4,
            "dy": 2,
            "sh": 12,
            "el": 95
          },
          "armB": {
            "dx": 0,
            "dy": 1,
            "sh": 10,
            "el": 70
          },
          "face": "smile"
        },
        {
          "t": 0.5,
          "rootX": -4,
          "rootY": 20.5,
          "bodyRot": 0,
          "torso": -12,
          "neck": 6,
          "legF": {
            "hip": 82,
            "knee": 70
          },
          "legB": {
            "hip": 74,
            "knee": 78
          },
          "armF": {
            "dx": 4,
            "dy": 2,
            "sh": 14,
            "el": 95
          },
          "armB": {
            "dx": 0,
            "dy": 1,
            "sh": 10,
            "el": 70
          },
          "face": "smile"
        },
        {
          "t": 1,
          "rootX": -4,
          "rootY": 20,
          "bodyRot": 0,
          "torso": -14,
          "neck": 4,
          "legF": {
            "hip": 82,
            "knee": 70
          },
          "legB": {
            "hip": 74,
            "knee": 78
          },
          "armF": {
            "dx": 4,
            "dy": 2,
            "sh": 12,
            "el": 95
          },
          "armB": {
            "dx": 0,
            "dy": 1,
            "sh": 10,
            "el": 70
          },
          "face": "smile"
        }
      ]
    },
    "parado": {
      "curva": "suave",
      "duracao": 2.094,
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 7,
            "knee": 16
          },
          "legB": {
            "hip": -7,
            "knee": 13
          },
          "armF": {
            "dx": 8,
            "dy": 2.5,
            "sh": -15,
            "el": 34
          },
          "armB": {
            "dx": 0.5,
            "dy": 1.5,
            "sh": -17,
            "el": 34
          },
          "face": "smile"
        },
        {
          "t": 0.34,
          "rootX": 0,
          "rootY": 1,
          "bodyRot": 0,
          "torso": 0,
          "neck": 7,
          "legF": {
            "hip": 4,
            "knee": 10
          },
          "legB": {
            "hip": -7,
            "knee": 10
          },
          "armF": {
            "dx": 9.5,
            "dy": 1.5,
            "sh": -3,
            "el": 49
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -35,
            "el": 34
          },
          "face": "smile"
        },
        {
          "t": 0.605,
          "rootX": 0,
          "rootY": -1,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 7,
            "knee": 13
          },
          "legB": {
            "hip": -7,
            "knee": 13
          },
          "armF": {
            "dx": 6,
            "dy": 1.5,
            "sh": -38,
            "el": 34
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -1,
            "el": 34
          },
          "face": "smile"
        }
      ]
    },
    "correndo": {
      "curva": "suave",
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 63
          },
          "legB": {
            "hip": 0,
            "knee": 11
          },
          "armF": {
            "dx": 8.5,
            "dy": 1.5,
            "sh": 0,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 0,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.15,
          "rootX": 0,
          "rootY": -2,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 37,
            "knee": 41
          },
          "legB": {
            "hip": -37,
            "knee": 11
          },
          "armF": {
            "dx": 7.5,
            "dy": 1.5,
            "sh": -37,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 37,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.22,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 45,
            "knee": 20
          },
          "legB": {
            "hip": -45,
            "knee": 11
          },
          "armF": {
            "dx": 6.5,
            "dy": 1,
            "sh": -45,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 45,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.25,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 46,
            "knee": 11
          },
          "legB": {
            "hip": -46,
            "knee": 13
          },
          "armF": {
            "dx": 6.5,
            "dy": 1,
            "sh": -46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.265,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 46,
            "knee": 11
          },
          "legB": {
            "hip": -46,
            "knee": 18
          },
          "armF": {
            "dx": 6.5,
            "dy": 0,
            "sh": -46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.3,
          "rootX": 0,
          "rootY": -1,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 44,
            "knee": 11
          },
          "legB": {
            "hip": -44,
            "knee": 29
          },
          "armF": {
            "dx": 6.5,
            "dy": 0,
            "sh": -44,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 44,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.42,
          "rootX": 0,
          "rootY": -2.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 22,
            "knee": 11
          },
          "legB": {
            "hip": -22,
            "knee": 57
          },
          "armF": {
            "dx": 6.5,
            "dy": 0,
            "sh": -22,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 18,
            "el": 97
          },
          "face": "smile"
        },
        {
          "t": 0.46,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": 11,
            "knee": 11
          },
          "legB": {
            "hip": -11,
            "knee": 62
          },
          "armF": {
            "dx": 6.5,
            "dy": 0,
            "sh": -11,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 11,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.545,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -13,
            "knee": 11
          },
          "legB": {
            "hip": 13,
            "knee": 61
          },
          "armF": {
            "dx": 9,
            "dy": 0,
            "sh": 13,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -13,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.555,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -16,
            "knee": 11
          },
          "legB": {
            "hip": 16,
            "knee": 59
          },
          "armF": {
            "dx": 9,
            "dy": 0.5,
            "sh": 16,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -16,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.625,
          "rootX": 0,
          "rootY": -2,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -32,
            "knee": 11
          },
          "legB": {
            "hip": 32,
            "knee": 47
          },
          "armF": {
            "dx": 10,
            "dy": 0,
            "sh": 32,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -32,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.69,
          "rootX": 0,
          "rootY": -1,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -43,
            "knee": 11
          },
          "legB": {
            "hip": 43,
            "knee": 29
          },
          "armF": {
            "dx": 10,
            "dy": 0,
            "sh": 43,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -43,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.745,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -46,
            "knee": 11
          },
          "legB": {
            "hip": 46,
            "knee": 12
          },
          "armF": {
            "dx": 10.5,
            "dy": 0,
            "sh": 46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.775,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -45,
            "knee": 21
          },
          "legB": {
            "hip": 45,
            "knee": 11
          },
          "armF": {
            "dx": 10,
            "dy": 0,
            "sh": 45,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -45,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.845,
          "rootX": 0,
          "rootY": -1.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -38,
            "knee": 42
          },
          "legB": {
            "hip": 38,
            "knee": 11
          },
          "armF": {
            "dx": 10,
            "dy": 0,
            "sh": 38,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -38,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.905,
          "rootX": 0,
          "rootY": -2.5,
          "bodyRot": 0,
          "torso": 13,
          "neck": 0,
          "legF": {
            "hip": -26,
            "knee": 55
          },
          "legB": {
            "hip": 26,
            "knee": 11
          },
          "armF": {
            "dx": 10,
            "dy": 0,
            "sh": 26,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -26,
            "el": 69
          },
          "face": "smile"
        }
      ]
    },
    "correndoTras": {
      "curva": "suave",
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 0,
            "knee": 63
          },
          "legB": {
            "hip": 0,
            "knee": 11
          },
          "armF": {
            "dx": 8,
            "dy": 0.5,
            "sh": 0,
            "el": 69
          },
          "armB": {
            "dx": 1.5,
            "dy": 0,
            "sh": 0,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.15,
          "rootX": 0,
          "rootY": -2,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 37,
            "knee": 41
          },
          "legB": {
            "hip": -37,
            "knee": 11
          },
          "armF": {
            "dx": 5,
            "dy": -1,
            "sh": -37,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 37,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.22,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 45,
            "knee": 20
          },
          "legB": {
            "hip": -45,
            "knee": 11
          },
          "armF": {
            "dx": 4,
            "dy": -1,
            "sh": -45,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 45,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.25,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 46,
            "knee": 11
          },
          "legB": {
            "hip": -46,
            "knee": 13
          },
          "armF": {
            "dx": 4,
            "dy": -1,
            "sh": -46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.265,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 46,
            "knee": 11
          },
          "legB": {
            "hip": -46,
            "knee": 18
          },
          "armF": {
            "dx": 3.5,
            "dy": -1,
            "sh": -46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.3,
          "rootX": 0,
          "rootY": -1,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 44,
            "knee": 11
          },
          "legB": {
            "hip": -44,
            "knee": 29
          },
          "armF": {
            "dx": 3.5,
            "dy": -1,
            "sh": -44,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 44,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.42,
          "rootX": 0,
          "rootY": -2.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 22,
            "knee": 11
          },
          "legB": {
            "hip": -22,
            "knee": 57
          },
          "armF": {
            "dx": 6,
            "dy": 0,
            "sh": -22,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 22,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.46,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": 11,
            "knee": 11
          },
          "legB": {
            "hip": -11,
            "knee": 62
          },
          "armF": {
            "dx": 7.5,
            "dy": 0,
            "sh": -11,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 11,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.545,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -13,
            "knee": 11
          },
          "legB": {
            "hip": 13,
            "knee": 61
          },
          "armF": {
            "dx": 9,
            "dy": 0.5,
            "sh": 13,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -13,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.555,
          "rootX": 0,
          "rootY": -3,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -16,
            "knee": 11
          },
          "legB": {
            "hip": 16,
            "knee": 59
          },
          "armF": {
            "dx": 9,
            "dy": -1,
            "sh": 16,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -16,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.625,
          "rootX": 0,
          "rootY": -2,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -32,
            "knee": 11
          },
          "legB": {
            "hip": 32,
            "knee": 47
          },
          "armF": {
            "dx": 8.5,
            "dy": -0.5,
            "sh": 32,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -32,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.69,
          "rootX": 0,
          "rootY": -1,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -43,
            "knee": 11
          },
          "legB": {
            "hip": 43,
            "knee": 29
          },
          "armF": {
            "dx": 9,
            "dy": -0.5,
            "sh": 43,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -43,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.745,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -46,
            "knee": 11
          },
          "legB": {
            "hip": 46,
            "knee": 12
          },
          "armF": {
            "dx": 9.5,
            "dy": -1,
            "sh": 46,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -46,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.775,
          "rootX": 0,
          "rootY": -0.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -45,
            "knee": 21
          },
          "legB": {
            "hip": 45,
            "knee": 11
          },
          "armF": {
            "dx": 9.5,
            "dy": -1.5,
            "sh": 45,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -45,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.845,
          "rootX": 0,
          "rootY": -1.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -38,
            "knee": 42
          },
          "legB": {
            "hip": 38,
            "knee": 11
          },
          "armF": {
            "dx": 10,
            "dy": -2,
            "sh": 38,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -38,
            "el": 69
          },
          "face": "smile"
        },
        {
          "t": 0.905,
          "rootX": 0,
          "rootY": -2.5,
          "bodyRot": 0,
          "torso": -5,
          "neck": 0,
          "legF": {
            "hip": -26,
            "knee": 55
          },
          "legB": {
            "hip": 26,
            "knee": 11
          },
          "armF": {
            "dx": 10.5,
            "dy": -1,
            "sh": 26,
            "el": 69
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -26,
            "el": 69
          },
          "face": "smile"
        }
      ]
    },
    "noAr": {
      "curva": "suave",
      "duracao": 2,
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 6,
          "neck": 0,
          "legF": {
            "hip": 57,
            "knee": 92
          },
          "legB": {
            "hip": 23,
            "knee": 80
          },
          "armF": {
            "dx": 12,
            "dy": -1,
            "sh": 63,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -50,
            "el": 17
          },
          "face": "smile"
        },
        {
          "t": 0.095,
          "rootX": -3,
          "rootY": -5,
          "bodyRot": 0,
          "torso": 6,
          "neck": 0,
          "legF": {
            "hip": 20,
            "knee": 41
          },
          "legB": {
            "hip": 8,
            "knee": 80
          },
          "armF": {
            "dx": 12,
            "dy": -1,
            "sh": 86,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -66,
            "el": 17
          },
          "face": "smile"
        },
        {
          "t": 0.58,
          "rootX": 0,
          "rootY": -17.5,
          "bodyRot": 0,
          "torso": 6,
          "neck": 0,
          "legF": {
            "hip": 25,
            "knee": 44
          },
          "legB": {
            "hip": 8,
            "knee": 107
          },
          "armF": {
            "dx": 12,
            "dy": -1,
            "sh": 94,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -72,
            "el": 17
          },
          "face": "smile"
        }
      ]
    },
    "comemorando": {
      "curva": "suave",
      "duracao": 0.524,
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": -1,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 63
          },
          "legB": {
            "hip": -17,
            "knee": 48
          },
          "armF": {
            "dx": 8.5,
            "dy": -5,
            "sh": -155,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 149,
            "el": 17
          },
          "face": "happy"
        },
        {
          "t": 0.125,
          "rootX": 0,
          "rootY": -5.5,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 34
          },
          "legB": {
            "hip": -17,
            "knee": 26
          },
          "armF": {
            "dx": 10.5,
            "dy": -2.5,
            "sh": -132,
            "el": 38
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 129,
            "el": 72
          },
          "face": "happy"
        },
        {
          "t": 0.44,
          "rootX": 0,
          "rootY": -14,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 34
          },
          "legB": {
            "hip": -17,
            "knee": 34
          },
          "armF": {
            "dx": 9.5,
            "dy": -2.5,
            "sh": -164,
            "el": 21
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 135,
            "el": 33
          },
          "face": "happy"
        },
        {
          "t": 0.56,
          "rootX": 0,
          "rootY": -14,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 34
          },
          "legB": {
            "hip": -17,
            "knee": 34
          },
          "armF": {
            "dx": 10,
            "dy": -0.5,
            "sh": -153,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 131,
            "el": 37
          },
          "face": "happy"
        },
        {
          "t": 0.77,
          "rootX": -0.5,
          "rootY": -11.5,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 17,
            "knee": 41
          },
          "legB": {
            "hip": -17,
            "knee": 41
          },
          "armF": {
            "dx": 8.5,
            "dy": -5,
            "sh": -155,
            "el": 17
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 149,
            "el": 17
          },
          "face": "happy"
        }
      ]
    },
    "triste": {
      "curva": "suave",
      "duracao": 2,
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 16,
          "neck": 26,
          "legF": {
            "hip": 7,
            "knee": 10
          },
          "legB": {
            "hip": -7,
            "knee": 10
          },
          "armF": {
            "dx": 8.5,
            "dy": 0.5,
            "sh": -17,
            "el": 25
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -3,
            "el": 6
          },
          "face": "sad"
        },
        {
          "t": 0.395,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 21,
          "neck": 36,
          "legF": {
            "hip": 7,
            "knee": 10
          },
          "legB": {
            "hip": -7,
            "knee": 10
          },
          "armF": {
            "dx": 8.5,
            "dy": 3,
            "sh": -13,
            "el": 26
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 6,
            "el": 6
          },
          "face": "sad"
        },
        {
          "t": 0.74,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 31,
          "neck": 19,
          "legF": {
            "hip": 7,
            "knee": 10
          },
          "legB": {
            "hip": -7,
            "knee": 13
          },
          "armF": {
            "dx": 7,
            "dy": 4.5,
            "sh": -16,
            "el": 30
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -3,
            "el": 6
          },
          "face": "sad"
        }
      ]
    },
    "carrinho": {
      "curva": "suave",
      "duracao": 2,
      "keys": [
        {
          "t": 0,
          "rootX": -31,
          "rootY": 27,
          "bodyRot": -69,
          "torso": 68,
          "neck": 21,
          "legF": {
            "hip": -56,
            "knee": 31
          },
          "legB": {
            "hip": -89,
            "knee": 33
          },
          "armF": {
            "dx": 4,
            "dy": 6.5,
            "sh": -72,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -89,
            "el": 11
          },
          "face": "shout"
        },
        {
          "t": 0.08,
          "rootX": -31,
          "rootY": 40,
          "bodyRot": -69,
          "torso": 68,
          "neck": 21,
          "legF": {
            "hip": -22,
            "knee": 93
          },
          "legB": {
            "hip": -70,
            "knee": 95
          },
          "armF": {
            "dx": 7,
            "dy": 4,
            "sh": -143,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -121,
            "el": 34
          },
          "face": "shout"
        },
        {
          "t": 0.155,
          "rootX": -29,
          "rootY": 10.5,
          "bodyRot": -69,
          "torso": 70,
          "neck": -7,
          "legF": {
            "hip": -59,
            "knee": 46
          },
          "legB": {
            "hip": -91,
            "knee": 27
          },
          "armF": {
            "dx": 4,
            "dy": 4,
            "sh": -114,
            "el": 18
          },
          "armB": {
            "dx": -3.5,
            "dy": 0,
            "sh": -126,
            "el": 23
          },
          "face": "shout"
        },
        {
          "t": 0.245,
          "rootX": -29,
          "rootY": 6.5,
          "bodyRot": -69,
          "torso": 77,
          "neck": 8,
          "legF": {
            "hip": -45,
            "knee": 64
          },
          "legB": {
            "hip": -101,
            "knee": 37
          },
          "armF": {
            "dx": 4,
            "dy": 4,
            "sh": -114,
            "el": 29
          },
          "armB": {
            "dx": -1,
            "dy": -1,
            "sh": -141,
            "el": 49
          },
          "face": "shout"
        },
        {
          "t": 0.365,
          "rootX": -28,
          "rootY": 18.5,
          "bodyRot": -69,
          "torso": 77,
          "neck": 8,
          "legF": {
            "hip": -22,
            "knee": 64
          },
          "legB": {
            "hip": -101,
            "knee": 80
          },
          "armF": {
            "dx": 4,
            "dy": 4,
            "sh": -136,
            "el": 72
          },
          "armB": {
            "dx": -1,
            "dy": -1,
            "sh": -141,
            "el": 65
          },
          "face": "shout"
        },
        {
          "t": 0.45,
          "rootX": -29.5,
          "rootY": 38.5,
          "bodyRot": -69,
          "torso": 78,
          "neck": -18,
          "legF": {
            "hip": -9,
            "knee": 0
          },
          "legB": {
            "hip": -77,
            "knee": 104
          },
          "armF": {
            "dx": 8,
            "dy": -0.5,
            "sh": -143,
            "el": 29
          },
          "armB": {
            "dx": -4,
            "dy": 2,
            "sh": -60,
            "el": 27
          },
          "face": "shout"
        }
      ]
    },
    "caidoFrente": {
      "curva": "suave",
      "duracao": 2,
      "keys": [
        {
          "t": 0,
          "rootX": 23,
          "rootY": 68,
          "bodyRot": 86,
          "torso": 4,
          "neck": -46,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": 3,
            "knee": 29
          },
          "armF": {
            "dx": 10.5,
            "dy": -2,
            "sh": 163,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 163,
            "el": 23
          },
          "face": "dizzy"
        },
        {
          "t": 0.315,
          "rootX": 23,
          "rootY": 68,
          "bodyRot": 86,
          "torso": 7,
          "neck": -46,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": 3,
            "knee": 29
          },
          "armF": {
            "dx": 10.5,
            "dy": -2,
            "sh": 163,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 163,
            "el": 23
          },
          "face": "dizzy"
        },
        {
          "t": 0.67,
          "rootX": 23,
          "rootY": 68,
          "bodyRot": 86,
          "torso": 15,
          "neck": -46,
          "legF": {
            "hip": 0,
            "knee": 17
          },
          "legB": {
            "hip": 3,
            "knee": 29
          },
          "armF": {
            "dx": 10.5,
            "dy": -2,
            "sh": 163,
            "el": 23
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": 163,
            "el": 23
          },
          "face": "dizzy"
        }
      ]
    },
    "caidoCostas": {
      "curva": "suave",
      "keys": [
        {
          "t": 0,
          "rootX": -25,
          "rootY": 69,
          "bodyRot": -86,
          "torso": 3,
          "neck": -14,
          "legF": {
            "hip": -9,
            "knee": 17
          },
          "legB": {
            "hip": 10,
            "knee": 29
          },
          "armF": {
            "dx": 9.5,
            "dy": -0.5,
            "sh": -40,
            "el": 38
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -20,
            "el": 23
          },
          "face": "dizzy"
        }
      ]
    },
    "levantando": {
      "curva": "suave",
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 25,
          "bodyRot": 0,
          "torso": 66,
          "neck": 14,
          "legF": {
            "hip": 83,
            "knee": 83
          },
          "legB": {
            "hip": 3,
            "knee": 89
          },
          "armF": {
            "dx": 7,
            "dy": 5,
            "sh": -23,
            "el": 20
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -58,
            "el": 55
          },
          "face": "dizzy"
        },
        {
          "t": 0.165,
          "rootX": 0,
          "rootY": 23,
          "bodyRot": 0,
          "torso": 23,
          "neck": 13,
          "legF": {
            "hip": 78,
            "knee": 78
          },
          "legB": {
            "hip": 2,
            "knee": 83
          },
          "armF": {
            "dx": 9,
            "dy": 2.5,
            "sh": -23,
            "el": 39
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -9,
            "el": 16
          },
          "face": "dizzy"
        },
        {
          "t": 0.235,
          "rootX": 0,
          "rootY": 21.5,
          "bodyRot": 0,
          "torso": 21,
          "neck": 12,
          "legF": {
            "hip": 72,
            "knee": 73
          },
          "legB": {
            "hip": 2,
            "knee": 78
          },
          "armF": {
            "dx": 8.5,
            "dy": 2.5,
            "sh": -21,
            "el": 22
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -10,
            "el": 17
          },
          "face": "dizzy"
        },
        {
          "t": 0.36,
          "rootX": 0,
          "rootY": 17.5,
          "bodyRot": 0,
          "torso": 18,
          "neck": 10,
          "legF": {
            "hip": 61,
            "knee": 62
          },
          "legB": {
            "hip": 0,
            "knee": 66
          },
          "armF": {
            "dx": 8,
            "dy": 1.5,
            "sh": -37,
            "el": 33
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -11,
            "el": 20
          },
          "face": "dizzy"
        },
        {
          "t": 0.57,
          "rootX": 0,
          "rootY": 10,
          "bodyRot": 0,
          "torso": 11,
          "neck": 6,
          "legF": {
            "hip": 37,
            "knee": 39
          },
          "legB": {
            "hip": -3,
            "knee": 41
          },
          "armF": {
            "dx": 6.5,
            "dy": -0.5,
            "sh": -68,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -14,
            "el": 26
          },
          "face": "focus"
        },
        {
          "t": 0.675,
          "rootX": 0,
          "rootY": 5.5,
          "bodyRot": 0,
          "torso": 7,
          "neck": 3,
          "legF": {
            "hip": 26,
            "knee": 29
          },
          "legB": {
            "hip": -5,
            "knee": 30
          },
          "armF": {
            "dx": 6.5,
            "dy": 0,
            "sh": -51,
            "el": 30
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -41,
            "el": 30
          },
          "face": "focus"
        },
        {
          "t": 0.78,
          "rootX": 0,
          "rootY": 3,
          "bodyRot": 0,
          "torso": 5,
          "neck": 2,
          "legF": {
            "hip": 16,
            "knee": 19
          },
          "legB": {
            "hip": -6,
            "knee": 20
          },
          "armF": {
            "dx": 6.5,
            "dy": 2.5,
            "sh": -41,
            "el": 73
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -16,
            "el": 32
          },
          "face": "focus"
        },
        {
          "t": 0.86,
          "rootX": 0,
          "rootY": 1.5,
          "bodyRot": 0,
          "torso": 4,
          "neck": 1,
          "legF": {
            "hip": 11,
            "knee": 14
          },
          "legB": {
            "hip": -6,
            "knee": 14
          },
          "armF": {
            "dx": 7.5,
            "dy": 0.5,
            "sh": -37,
            "el": 34
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -17,
            "el": 33
          },
          "face": "focus"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 0,
          "bodyRot": 0,
          "torso": 3,
          "neck": 0,
          "legF": {
            "hip": 7,
            "knee": 10
          },
          "legB": {
            "hip": -7,
            "knee": 10
          },
          "armF": {
            "dx": 7,
            "dy": 1.5,
            "sh": -22,
            "el": 51
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -17,
            "el": 34
          },
          "face": "focus"
        }
      ]
    },
    "cambaleio": {
      "curva": "suave",
      "keys": [
        {
          "t": 0,
          "rootX": 0,
          "rootY": 2,
          "bodyRot": 0,
          "torso": -23,
          "neck": -20,
          "legF": {
            "hip": 20,
            "knee": 20
          },
          "legB": {
            "hip": -20,
            "knee": 20
          },
          "armF": {
            "dx": 10.5,
            "dy": -2,
            "sh": 132,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -120,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.06,
          "rootX": 0.5,
          "rootY": 3.5,
          "bodyRot": 0,
          "torso": -22,
          "neck": -20,
          "legF": {
            "hip": 31,
            "knee": 28
          },
          "legB": {
            "hip": -31,
            "knee": 20
          },
          "armF": {
            "dx": 9,
            "dy": -2,
            "sh": 142,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -131,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.175,
          "rootX": 1,
          "rootY": 5,
          "bodyRot": 0,
          "torso": -20,
          "neck": -20,
          "legF": {
            "hip": 40,
            "knee": 34
          },
          "legB": {
            "hip": -40,
            "knee": 20
          },
          "armF": {
            "dx": 9,
            "dy": -2.5,
            "sh": 157,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -147,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.19,
          "rootX": 1,
          "rootY": 5,
          "bodyRot": 0,
          "torso": -20,
          "neck": -20,
          "legF": {
            "hip": 40,
            "knee": 34
          },
          "legB": {
            "hip": -40,
            "knee": 20
          },
          "armF": {
            "dx": 9,
            "dy": -2.5,
            "sh": 158,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -177,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.24,
          "rootX": 1,
          "rootY": 4.5,
          "bodyRot": 0,
          "torso": -19,
          "neck": -20,
          "legF": {
            "hip": 36,
            "knee": 31
          },
          "legB": {
            "hip": -36,
            "knee": 20
          },
          "armF": {
            "dx": 9.5,
            "dy": -2,
            "sh": 160,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -172,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.325,
          "rootX": 1,
          "rootY": 2,
          "bodyRot": 0,
          "torso": -18,
          "neck": -20,
          "legF": {
            "hip": 22,
            "knee": 21
          },
          "legB": {
            "hip": -22,
            "knee": 20
          },
          "armF": {
            "dx": 10,
            "dy": -1.5,
            "sh": 157,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -189,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.365,
          "rootX": 1,
          "rootY": 3,
          "bodyRot": 0,
          "torso": -18,
          "neck": -20,
          "legF": {
            "hip": 14,
            "knee": 20
          },
          "legB": {
            "hip": -14,
            "knee": 24
          },
          "armF": {
            "dx": 8.5,
            "dy": -3.5,
            "sh": 153,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -168,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.42,
          "rootX": 1,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -18,
          "neck": -20,
          "legF": {
            "hip": 5,
            "knee": 20
          },
          "legB": {
            "hip": -5,
            "knee": 30
          },
          "armF": {
            "dx": 9.5,
            "dy": -2,
            "sh": 145,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -200,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.46,
          "rootX": 1,
          "rootY": 5,
          "bodyRot": 0,
          "torso": -19,
          "neck": -20,
          "legF": {
            "hip": 1,
            "knee": 20
          },
          "legB": {
            "hip": -1,
            "knee": 33
          },
          "armF": {
            "dx": 10,
            "dy": -2.5,
            "sh": 139,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -168,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.535,
          "rootX": 1,
          "rootY": 5,
          "bodyRot": 0,
          "torso": -19,
          "neck": -20,
          "legF": {
            "hip": 1,
            "knee": 20
          },
          "legB": {
            "hip": -1,
            "knee": 34
          },
          "armF": {
            "dx": 10,
            "dy": -2.5,
            "sh": 125,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -160,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.59,
          "rootX": 1,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -20,
          "neck": -20,
          "legF": {
            "hip": 7,
            "knee": 20
          },
          "legB": {
            "hip": -7,
            "knee": 30
          },
          "armF": {
            "dx": 9,
            "dy": -2,
            "sh": 116,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -126,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.6,
          "rootX": 1,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -20,
          "neck": -20,
          "legF": {
            "hip": 8,
            "knee": 20
          },
          "legB": {
            "hip": -8,
            "knee": 28
          },
          "armF": {
            "dx": 9,
            "dy": -2.5,
            "sh": 115,
            "el": 29
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -126,
            "el": 29
          },
          "face": "dizzy"
        },
        {
          "t": 0.61,
          "rootX": 0.5,
          "rootY": 4,
          "bodyRot": 0,
          "torso": -19,
          "neck": -19,
          "legF": {
            "hip": 12,
            "knee": 22
          },
          "legB": {
            "hip": -10,
            "knee": 29
          },
          "armF": {
            "dx": 9.5,
            "dy": -1.5,
            "sh": 112,
            "el": 28
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -164,
            "el": 28
          },
          "face": "dizzy"
        },
        {
          "t": 0.645,
          "rootX": 0.5,
          "rootY": 5,
          "bodyRot": 0,
          "torso": -16,
          "neck": -16,
          "legF": {
            "hip": 24,
            "knee": 27
          },
          "legB": {
            "hip": -14,
            "knee": 30
          },
          "armF": {
            "dx": 9,
            "dy": -2,
            "sh": 103,
            "el": 28
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -87,
            "el": 27
          },
          "face": "dizzy"
        },
        {
          "t": 0.745,
          "rootX": 0,
          "rootY": 12,
          "bodyRot": 0,
          "torso": 32,
          "neck": -8,
          "legF": {
            "hip": 52,
            "knee": 49
          },
          "legB": {
            "hip": -20,
            "knee": 45
          },
          "armF": {
            "dx": 9.5,
            "dy": 0,
            "sh": 42,
            "el": 26
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -62,
            "el": 23
          },
          "face": "dizzy"
        },
        {
          "t": 0.82,
          "rootX": 0,
          "rootY": 16.5,
          "bodyRot": 0,
          "torso": 36,
          "neck": -1,
          "legF": {
            "hip": 64,
            "knee": 61
          },
          "legB": {
            "hip": -16,
            "knee": 58
          },
          "armF": {
            "dx": 9.5,
            "dy": 0,
            "sh": 31,
            "el": 24
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -47,
            "el": 21
          },
          "face": "dizzy"
        },
        {
          "t": 0.9,
          "rootX": 0,
          "rootY": 20.5,
          "bodyRot": 0,
          "torso": 45,
          "neck": 6,
          "legF": {
            "hip": 71,
            "knee": 70
          },
          "legB": {
            "hip": -7,
            "knee": 72
          },
          "armF": {
            "dx": 9.5,
            "dy": 0,
            "sh": 10,
            "el": 22
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -32,
            "el": 18
          },
          "face": "dizzy"
        },
        {
          "t": 1,
          "rootX": 0,
          "rootY": 25.5,
          "bodyRot": 0,
          "torso": 69,
          "neck": 14,
          "legF": {
            "hip": 83,
            "knee": 83
          },
          "legB": {
            "hip": -45,
            "knee": 54
          },
          "armF": {
            "dx": 9,
            "dy": 2,
            "sh": -37,
            "el": 46
          },
          "armB": {
            "dx": 0,
            "dy": 0,
            "sh": -9,
            "el": 14
          },
          "face": "dizzy"
        }
      ]
    }
  }
};
