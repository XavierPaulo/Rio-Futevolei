// 5.0 Estilo "Colagem": o jogo como recortes de revista colados numa folha (cartaz hippie dos anos 70,
// capa de CD de rock dos anos 80/90, humor de quadrinho). Editado pelo editor de visual
// (docs/editor-visual.html), que regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
//   paleta     — tintas de impressão: o cenário puxa cada cor para a tinta mais próxima
//   fidelidade — 0 = cor original, 1 = só as tintas da paleta
//   faixas     — tons de luz e sombra de cada cor (2 a 5; menos = mais chapado)
//   reticula   — retícula de gráfica nas sombras: tamanho do ponto (px), força (0–1) e ângulo (graus)
//   desalinho  — impressão barata: o vermelho sai deslocado (px)
//   granulado  — textura do papel (0–0.2)
//   contorno   — força do contorno escuro (0–1)
//   mosaico    — céu em quadradinhos, como o cartaz da girafa (tamanho do quadrado em px; 0 = desliga)
//   ceu        — tipo: 'raios' (raios de cartaz hippie, como a carta de tarô) | 'mosaico' | 'normal';
//                raios (quantidade), forcaRaios (0–1), solX/solY (centro, 0–1 da tela), cor1 (topo), cor2 (horizonte), sol
//   desempenho — 5.0: o que deixa o jogo mais leve (vale para todos os estilos, exceto direcoesRecorte, que é da Colagem):
//                celular.resolucaoEfeito = pixels do efeito (Colagem, Caneta, Pincel) por pixel da tela no celular/tablet
//                (1 = como no computador; o efeito é calculado nessa resolução e ampliado; os atletas e a bola ficam nítidos);
//                direcoesRecorte = direções que o recorte de papel do cenário procura (computador; celular.direcoesRecorte no
//                celular; menos = mais leve, 4–12); sprites = poses de base dos atletas (parado, correndo, correndo de costas,
//                no ar, comemorando, triste) desenhadas uma vez em folhas de quadros e reaproveitadas (ligado; quadros por
//                volta de cada animação, 6–24); golpes, preparação, quedas e carrinho continuam desenhados na hora;
//                5.2 executavel = modo leve do executável Windows do Modo Evento (tools/exe-evento; F8 no executável liga
//                e desliga; padraoLigado = como ele abre da primeira vez): resolucaoTela (pontos por pixel da tela; 1 = sem
//                ampliar em telas com zoom), resolucaoEfeito (efeito do cenário, como o do celular) e direcoesRecorte.
//                Só vale no executável (endereço com ?leve); o navegador não muda.
//   recorteCenario — cada objeto do cenário vira recorte: borda de papel (px), contorno (px), cor, sombra
//   recorte    — atletas e bola: borda branca de recorte de tesoura (px), cor do papel, lados do corte
//                (menos = mais "tesourado"), sombra do recorte colado (deslocamento e cor)
//   reticulaAtleta — pontinhos de impressão por cima dos atletas (força 0–1, tamanho em px)
//   granuladoAtleta — fibra do papel nos atletas (0–1)
//   acabamentoNaPlaca — 5.0: o acabamento de recorte dos atletas na quadra (borda, sombra, pontinhos, fibra, foto e
//                estampa gasta) feito na placa de vídeo (src/art/collageGpu.js); false = jeito antigo, no canvas (mais pesado)
//   visualAtletas — atletas em cartoon: cabeça, corpo, músculo (0–1), contorno, mãos, pés, escala,
//                desgaste (estampa gasta, 0–1), jeito padrão do rosto e, por atleta: olhar (relax|intenso|normal),
//                sorriso (canto|serio|normal), tatuagem (cor ou null), corrente (cor de ouro ou null), músculo,
//                barbaPorFazer; rostoHumano (olhos, nariz e boca de gente); foto = acabamento de foto de revista
//                (cor: quanto da cor original volta, contraste, brilho, escuro = tinta das sombras, claro = papel)
//   atletas    — atletas mostrados no menu Visual Colagem · sugestoes — ideias de atletas (nome, ref, personalidade, visual)
//   interface  — 5.0 interface carioca (menus, jogadores, seleção, placar, tutorial) no estilo Colagem: ligado,
//                calcadao (faixas com as ondas do calçadão de Copacabana), bola (bola de futevôlei no item escolhido),
//                animacoes (entrada das telas e raios do sol nos avisos), tempoEntrada (ms) e cores;
//                estilo ('calcadao' = original da 5.0 | 'porDoSol' = Pôr do Sol no Arpoador: botões, títulos e logo;
//                os fundos das telas não mudam) e porDoSol (cores desse estilo)
export default {
  "interface": {
    "ligado": true,
    "calcadao": true,
    "bola": false,
    "animacoes": true,
    "tempoEntrada": 320,
    "estilo": "porDoSol",
    "porDoSol": {
      "manga": "#ffb23e",
      "lagoa": "#0e7c74",
      "coral": "#ff6f59",
      "lilas": "#8e7cf0",
      "rosa": "#ff8fb1",
      "ameixa": "#3a1f3d",
      "creme": "#fff6ea",
      "voltar": "#ffe1d9"
    },
    "cores": {
      "sol": "#ffd21a",
      "mar": "#0f8fa6",
      "marFundo": "#0b2747",
      "laranja": "#ff7a2e",
      "verde": "#13914f",
      "rosa": "#ff3d8b",
      "pedraEscura": "#1a1622",
      "pedraClara": "#fbf6e8",
      "placa": "#1d4fa3"
    }
  },
  "paleta": [
    "#d9261c",
    "#ff3d8b",
    "#ff7a2e",
    "#b8952a",
    "#1f2a66",
    "#8c8fd8",
    "#e3f230",
    "#3f8a4a",
    "#e9cf9a",
    "#f4ecd8",
    "#6b3a1e",
    "#1a1622"
  ],
  "fidelidade": 0.5,
  "faixas": 4,
  "reticula": {
    "tamanho": 5,
    "forca": 0.28,
    "angulo": 15
  },
  "desalinho": 0.8,
  "granulado": 0.05,
  "contorno": 0.26,
  "mosaico": 14,
  "ceu": {
    "tipo": "raios",
    "raios": 22,
    "forcaRaios": 0.8,
    "solX": 0.21,
    "solY": 0.8,
    "cor1": "#8a90dc",
    "cor2": "#ffb27a",
    "sol": "#fff1c9"
  },
  "desempenho": {
    "celular": {
      "resolucaoEfeito": 1,
      "direcoesRecorte": 6
    },
    "direcoesRecorte": 12,
    "sprites": {
      "ligado": false,
      "quadros": 12
    },
    "executavel": {
      "padraoLigado": true,
      "resolucaoTela": 1,
      "resolucaoEfeito": 0.75,
      "direcoesRecorte": 6
    }
  },
  "recorteCenario": {
    "borda": 1.5,
    "contorno": 1.2,
    "cor": "#efe4cf",
    "sombraX": 2,
    "sombraY": 3
  },
  "recorte": {
    "borda": 1.5,
    "cor": "#f1e8d6",
    "lados": 10,
    "sombraX": 2.5,
    "sombraY": 3.5,
    "sombraCor": "rgba(40, 18, 10, 0.32)"
  },
  "reticulaAtleta": {
    "forca": 0,
    "tamanho": 3.5
  },
  "granuladoAtleta": 0.9,
  "acabamentoNaPlaca": true,
  "atletas": [
    "arcano",
    "rosa",
    "carneiro",
    "pePato",
    "dada",
    "tito"
  ],
  "sugestoes": [
    {
      "nome": "Nunca Esconde",
      "ref": "cartaz \"Never Hide\"",
      "personalidade": "Diva colecionadora: vaidosa, generosa e barulhenta. Carrega a cabeça cheia de bugigangas e a torcida inteira atrás dela.",
      "visual": "Turbante vermelho cheio de bonequinhos, óculos brancos de bolinha, boca brilhante; vermelho, creme e dourado."
    }
  ],
  "visualAtletas": {
    "ligado": true,
    "cabeca": 0.52,
    "corpo": 1.02,
    "musculo": 0.55,
    "contorno": 0.8,
    "contornoCabeca": 0.7,
    "maos": 1.6,
    "pes": 1.3,
    "escala": 0.98,
    "desgaste": 0.23,
    "padrao": {
      "olhar": "relax",
      "sorriso": "canto"
    },
    "atletas": {
      "tito": {
        "olhar": "arregalado",
        "sorriso": "normal",
        "tatuagem": "#1f2a66",
        "corrente": null,
        "musculo": 0.45,
        "barbaPorFazer": false
      },
      "dada": {
        "olhar": "arregalado",
        "sorriso": "normal",
        "tatuagem": null,
        "corrente": "#e0b030",
        "musculo": 0.5
      },
      "arcano": {
        "olhar": "relax",
        "sorriso": "canto",
        "tatuagem": null,
        "corrente": "#e0b030",
        "musculo": 0.6,
        "barbaPorFazer": true
      },
      "rosa": {
        "olhar": "intenso",
        "sorriso": "serio",
        "tatuagem": "#1a1622",
        "corrente": null,
        "musculo": 0.55
      },
      "carneiro": {
        "olhar": "relax",
        "sorriso": "normal",
        "tatuagem": null,
        "corrente": null,
        "musculo": 0.6,
        "barbaPorFazer": true
      },
      "pePato": {
        "olhar": "intenso",
        "sorriso": "serio",
        "tatuagem": "#1f2a66",
        "corrente": "#e0b030",
        "musculo": 1,
        "barbaPorFazer": true
      },
      "giulia": {
        "olhar": "relax",
        "sorriso": "canto",
        "tatuagem": null,
        "corrente": "#e0b030",
        "musculo": 0.6
      },
      "zefa": {
        "olhar": "normal",
        "sorriso": "normal",
        "tatuagem": null,
        "corrente": null,
        "musculo": 0.6
      },
      "tubarao": {
        "olhar": "intenso",
        "sorriso": "canto",
        "tatuagem": "#1f2a66",
        "corrente": "#e0b030",
        "musculo": 1,
        "barbaPorFazer": true
      },
      "pipoca": {
        "olhar": "normal",
        "sorriso": "canto",
        "tatuagem": null,
        "corrente": null,
        "musculo": 0.5
      },
      "drauzio": {
        "olhar": "relax",
        "sorriso": "canto",
        "tatuagem": null,
        "corrente": "#e0b030",
        "musculo": 0.8,
        "barbaPorFazer": true
      },
      "varella": {
        "olhar": "relax",
        "sorriso": "serio",
        "tatuagem": "#1a1622",
        "corrente": null,
        "musculo": 0.7
      }
    },
    "rostoHumano": true,
    "foto": {
      "ligado": true,
      "cor": 0.8,
      "contraste": 1.4,
      "brilho": 0.99,
      "escuro": "#16131c",
      "claro": "#f4ecd8"
    }
  }
};
