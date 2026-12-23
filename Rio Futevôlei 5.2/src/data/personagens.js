// 5.0 Personagens: rig dos atletas (pontos das juntas e tamanho de cada parte do corpo), editado na aba
// Personagens (docs/editor-personagens.html). O editor regrava o arquivo a partir da linha do export:
// o que vem depois dela é JSON puro. Vale para os estilos Pincel e Colagem (src/art/brush.js);
// é só visual (não muda a hitbox nem a física). Código em src/art/rig.js.
//   ligado    — false: todos os atletas voltam ao corpo original
//   pesNoChao — true: ao mudar a altura da coxa/canela, o quadril sobe/desce para os pés continuarem na areia
//   padrao    — vale para todos os atletas
//   atletas   — { id: ajustes próprios } (só o que for diferente do padrão; o resto vem do padrão)
//   partes    — { cabeca|pescoco|tronco|braco|antebraco|mao|coxa|canela|pe: { altura, largura } } (1 = original);
//               pescoco também tem encaixe (0–0,6; padrão 0,25 = sai do tronco a 25% do comprimento, da base para cima)
//   juntas    — { quadril|ombroF|ombroB|quadrilF|quadrilB: { x, y } } deslocamento em px do desenho de 256 px
//               (x + = para a frente, y + = para baixo). F = lado da frente, B = lado de trás.
//   membros   — { pernaF|pernaB|bracoF|bracoB: tamanho } (5.2; 0,5–1,5, 1 = original): o membro inteiro
//               (perna = coxa+canela+pé, braço = braço+antebraço+mão) cresce/encolhe a partir do quadril/ombro
export default {
  "ligado": true,
  "pesNoChao": true,
  "padrao": {
    "partes": {},
    "juntas": {}
  },
  "atletas": {
    "giulia": {
      "partes": {
        "pescoco": {
          "altura": 1.45,
          "largura": 0.67
        },
        "tronco": {
          "altura": 0.95
        },
        "mao": {
          "altura": 0.9
        }
      },
      "juntas": {
        "quadrilF": {
          "x": -5.5
        },
        "quadrilB": {
          "x": 3.5
        }
      },
      "membros": {
        "pernaB": 0.94,
        "bracoB": 0.9
      }
    },
    "tom": {
      "partes": {
        "pescoco": {
          "altura": 1.39,
          "largura": 0.99
        },
        "tronco": {
          "altura": 0.9,
          "largura": 1.16
        },
        "antebraco": {
          "altura": 0.91,
          "largura": 2.5
        },
        "coxa": {
          "largura": 1.35
        },
        "canela": {
          "largura": 0.3
        },
        "cabeca": {
          "altura": 0.96,
          "largura": 0.96
        }
      },
      "juntas": {},
      "membros": {
        "pernaB": 0.95,
        "bracoB": 0.9
      }
    },
    "zefa": {
      "partes": {
        "coxa": {
          "altura": 0.99
        },
        "pescoco": {
          "altura": 1.64,
          "largura": 0.59
        },
        "tronco": {
          "altura": 0.88
        },
        "pe": {
          "altura": 1.26
        },
        "mao": {
          "altura": 0.9,
          "largura": 0.9
        }
      },
      "juntas": {},
      "membros": {
        "bracoB": 0.9,
        "pernaB": 0.94
      }
    },
    "nando": {
      "partes": {
        "tronco": {
          "largura": 1.07,
          "altura": 0.97
        },
        "pescoco": {
          "altura": 1.26
        },
        "pe": {
          "altura": 1.34
        }
      },
      "juntas": {},
      "membros": {
        "pernaB": 0.96,
        "bracoB": 0.9
      }
    }
  }
};
