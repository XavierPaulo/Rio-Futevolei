// Marcas patrocinadoras — dados puros, editados pelo editor de marcas (docs/editor-marcas.html), que
// regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
//
// enabled  false = a marca não aparece no jogo
// name     nome da marca, como aparece nas placas
// product  descrição curta (o que ela vende): aparece menor, abaixo do nome
// logo     id do desenho do logo em src/art/logos.js (usado quando não há imagem)
// image    logo enviado como imagem (caminho a partir da raiz do jogo) ou null
// colors   bg = fundo do banner · fg = cor do nome · accent = faixa e detalhes
// weight   peso no rodízio das placas (1 = normal; 2 = aparece o dobro)
// font     fonte do nome (id em src/art/logos.js → BRAND_FONTS); sem font = Lilita One
// outline  contorno do nome em px (0 = sem contorno); sem outline = 4
// logoOnly true = sem nome nem descrição: só o logo, centralizado
// removeBg true = apaga o fundo liso da imagem que encosta nas bordas (para JPG sem transparência)
// logoScale zoom do logo em % (100 = normal; 20 a 300)
// nameAs   "image" = no lugar do nome e da descrição, mostra a imagem nameImage (enviada); sem nameAs = nome escrito
// nameImage imagem que vai no lugar do nome (caminho a partir da raiz do jogo) · nameScale = zoom dela em % (100 = normal)
export default {
  "sunburn": {
    "enabled": true,
    "name": "SunBurn",
    "product": "Filtro solar",
    "logo": "sunburn",
    "image": null,
    "colors": {
      "bg": "#ff7a1a",
      "fg": "#ffffff",
      "accent": "#ffd21a"
    },
    "weight": 1,
    "logoOnly": false
  },
  "arabom": {
    "enabled": true,
    "name": "AraBom",
    "product": "Comida árabe",
    "logo": "camelinho",
    "image": null,
    "colors": {
      "bg": "#f6e3b4",
      "fg": "#b3261e",
      "accent": "#d9a35b"
    },
    "weight": 1
  },
  "calango": {
    "enabled": true,
    "name": "Calango Lindo",
    "product": "Óculos de sol",
    "logo": "lagartixa",
    "image": null,
    "colors": {
      "bg": "#4a5a24",
      "fg": "#ff9a3c",
      "accent": "#5f6e2c"
    },
    "weight": 1
  },
  "chimamate": {
    "enabled": true,
    "name": "Chimamate",
    "product": "Mate",
    "logo": "cuia",
    "image": null,
    "colors": {
      "bg": "#2f6b2f",
      "fg": "#f4e6c3",
      "accent": "#8a5a2b"
    },
    "weight": 1
  },
  "angra": {
    "enabled": true,
    "name": "Angra",
    "product": "Água",
    "logo": "gotas",
    "image": null,
    "colors": {
      "bg": "#e8f6ff",
      "fg": "#0a5fbf",
      "accent": "#1fa4ff"
    },
    "weight": 1
  },
  "sucaza": {
    "enabled": true,
    "name": "Su Caza",
    "product": "Bolas",
    "logo": "bola",
    "image": null,
    "colors": {
      "bg": "#1d1a2b",
      "fg": "#ffd21a",
      "accent": "#ff5fa2"
    },
    "weight": 1
  },
  "cambitos": {
    "enabled": true,
    "name": "Cambitos",
    "product": "Pré-treino",
    "logo": "varas",
    "image": null,
    "colors": {
      "bg": "#141414",
      "fg": "#b6ff2e",
      "accent": "#b6ff2e"
    },
    "weight": 1
  },
  "vaprala": {
    "enabled": true,
    "name": "VáPralá",
    "product": "Curso de inglês",
    "logo": "balao-aviao",
    "image": null,
    "colors": {
      "bg": "#1d5cff",
      "fg": "#ffffff",
      "accent": "#ff3b4f"
    },
    "weight": 1
  },
  "coentro": {
    "enabled": true,
    "name": "Coentro Verde",
    "product": "Comida natural",
    "logo": "coentro",
    "image": null,
    "colors": {
      "bg": "#ffffff",
      "fg": "#2f9e44",
      "accent": "#7cc95a"
    },
    "weight": 1
  },
  "marcaNova": {
    "enabled": true,
    "name": "Cordel e Carranca",
    "product": "Games",
    "logo": "",
    "image": "assets/marcas/marcaNova-1796937305058.png",
    "colors": {
      "bg": "#ffffff",
      "fg": "#ffffff",
      "accent": "#e6a91a"
    },
    "weight": 2,
    "logoOnly": true,
    "logoScale": 105
  },
  "marcaNova2": {
    "enabled": true,
    "name": "Inter CTs",
    "product": "Produto",
    "logo": "",
    "image": "assets/marcas/marcaNova2-1796936038272.png",
    "colors": {
      "bg": "#ffffff",
      "fg": "#ffffff",
      "accent": "#1d1a2b"
    },
    "weight": 2,
    "logoOnly": true,
    "logoScale": 155
  },
  "marcaNova3": {
    "enabled": true,
    "name": "Amaçaí",
    "product": "Produto",
    "logo": "",
    "image": "assets/marcas/marcaNova3-1796936351973.png",
    "colors": {
      "bg": "#583160",
      "fg": "#ffffff",
      "accent": "#fadb60"
    },
    "weight": 1,
    "logoOnly": true,
    "font": "caveat",
    "logoScale": 215
  },
  "marcaNova4": {
    "enabled": true,
    "name": "Piracanjuba",
    "product": "Pro Force",
    "logo": "",
    "image": "assets/marcas/marcaNova4-1796936472711.png",
    "colors": {
      "bg": "#ffffff",
      "fg": "#5f2f0c",
      "accent": "#5f2f0c"
    },
    "weight": 1,
    "outline": 0,
    "removeBg": true,
    "logoScale": 125
  },
  "marcaNova5": {
    "enabled": true,
    "name": "Japa Night",
    "product": "Produto",
    "logo": "",
    "image": "assets/marcas/marcaNova5-1796936679683.jpg",
    "colors": {
      "bg": "#ffffff",
      "fg": "#ffffff",
      "accent": "#ff010b"
    },
    "weight": 1,
    "logoOnly": true,
    "removeBg": true,
    "logoScale": 105
  },
  "marcaNova6": {
    "enabled": true,
    "name": "Mariana",
    "product": "Produto",
    "logo": "",
    "image": "assets/marcas/marcaNova6-1796937836613.jpg",
    "colors": {
      "bg": "#000000",
      "fg": "#ffffff",
      "accent": "#9b5cff"
    },
    "weight": 1,
    "removeBg": true,
    "logoOnly": true
  }
};
