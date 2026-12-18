// 5.2 Atributos: força, agilidade, precisão e pique de cada atleta (1 a 10), editados no editor de
// Atributos (docs/editor-atributos.html). O editor regrava o arquivo a partir da linha do export: o que vem
// depois dela é JSON puro. Lido em src/art/characters.js, que põe estes valores por cima dos do código
// (os do código ficam em STATS_ORIGINAIS). O total esperado de cada atleta é STAT_TOTAL de src/art/custom.js
// (24, o mesmo do Criar Jogador); o editor mostra se está certo, faltando ou sobrando, mas grava assim mesmo.
//   ligado  — false: todos os atletas voltam aos atributos do código
//   atletas — { id: { forca, agilidade, precisao, pique } } (atleta sem entrada fica com os do código)
export default {
  "ligado": true,
  "atletas": {
    "giulia": {
      "forca": 7,
      "agilidade": 6,
      "precisao": 5,
      "pique": 6
    },
    "zefa": {
      "forca": 5,
      "agilidade": 8,
      "precisao": 6,
      "pique": 5
    },
    "tubarao": {
      "forca": 9,
      "agilidade": 4,
      "precisao": 5,
      "pique": 6
    },
    "pipoca": {
      "forca": 4,
      "agilidade": 6,
      "precisao": 9,
      "pique": 5
    },
    "nando": {
      "forca": 5,
      "agilidade": 7,
      "precisao": 4,
      "pique": 8
    },
    "drauzio": {
      "forca": 6,
      "agilidade": 4,
      "precisao": 7,
      "pique": 7
    },
    "varella": {
      "forca": 5,
      "agilidade": 8,
      "precisao": 5,
      "pique": 6
    },
    "tito": {
      "forca": 6,
      "agilidade": 4,
      "precisao": 8,
      "pique": 6
    },
    "dada": {
      "forca": 5,
      "agilidade": 6,
      "precisao": 6,
      "pique": 7
    },
    "tom": {
      "forca": 10,
      "agilidade": 6,
      "precisao": 5,
      "pique": 3
    },
    "arcano": {
      "forca": 5,
      "agilidade": 5,
      "precisao": 8,
      "pique": 6
    },
    "rosa": {
      "forca": 4,
      "agilidade": 7,
      "precisao": 8,
      "pique": 5
    },
    "carneiro": {
      "forca": 5,
      "agilidade": 5,
      "precisao": 6,
      "pique": 8
    },
    "pePato": {
      "forca": 7,
      "agilidade": 3,
      "precisao": 7,
      "pique": 7
    },
    "treinador": {
      "forca": 5,
      "agilidade": 5,
      "precisao": 8,
      "pique": 6
    }
  }
};
