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
    "enabled": false,
    "name": "SunBurn",
    "product": "Cuidados Praianos",
    "logo": "sunburn",
    "image": "assets/marcas/sunburn-1797435323897.png",
    "colors": {
      "bg": "#fa6800",
      "fg": "#ffffff",
      "accent": "#ffcf2e"
    },
    "weight": 1,
    "logoOnly": false,
    "font": "fredoka",
    "outline": 0
  },
  "arabom": {
    "enabled": false,
    "name": "AraBom",
    "product": "Comida árabe",
    "logo": "camelinho",
    "image": "assets/marcas/arabom-1797435930887.png",
    "colors": {
      "bg": "#dfd4b9",
      "fg": "#b3261e",
      "accent": "#e56343"
    },
    "weight": 1,
    "font": "marker",
    "outline": 0,
    "nameAs": "image",
    "nameImage": "assets/marcas/arabom-nome-1797435937396.png",
    "nameScale": 60
  },
  "calango": {
    "enabled": false,
    "name": "Calango Lindo",
    "product": "Sport Gear",
    "logo": "lagartixa",
    "image": "assets/marcas/calango-1797446855436.png",
    "colors": {
      "bg": "#4a5a24",
      "fg": "#ff9a3c",
      "accent": "#5f6e2c"
    },
    "weight": 1,
    "outline": 0,
    "font": "nunito"
  },
  "chimamate": {
    "enabled": false,
    "name": "Chimamate",
    "product": "Refresque-se",
    "logo": "cuia",
    "image": "assets/marcas/chimamate-1797426919479.png",
    "colors": {
      "bg": "#2f6b2f",
      "fg": "#f4e6c3",
      "accent": "#8a5a2b"
    },
    "weight": 1,
    "outline": 0,
    "logoScale": 110
  },
  "angra": {
    "enabled": false,
    "name": "Angra",
    "product": "Pureza",
    "logo": "gotas",
    "image": "assets/marcas/angra-1797436842156.png",
    "colors": {
      "bg": "#d1edff",
      "fg": "#0a5fbf",
      "accent": "#1fa4ff"
    },
    "weight": 1,
    "font": "nunito",
    "outline": 0,
    "nameAs": "image",
    "nameImage": "assets/marcas/angra-nome-1797436424894.png",
    "nameScale": 55
  },
  "sucaza": {
    "enabled": false,
    "name": "Su Caza",
    "product": "Esportivo",
    "logo": "bola",
    "image": "assets/marcas/sucaza-1797437815385.png",
    "colors": {
      "bg": "#ffcf2e",
      "fg": "#ffd21a",
      "accent": "#4480c0"
    },
    "weight": 1,
    "outline": 0,
    "font": "fredoka",
    "logoScale": 85,
    "nameAs": "image",
    "nameImage": "assets/marcas/sucaza-nome-1797437850193.png",
    "nameScale": 70
  },
  "cambitos": {
    "enabled": false,
    "name": "Cambitos",
    "product": "Pré-treino",
    "logo": "varas",
    "image": "assets/marcas/cambitos-1797446173251.png",
    "colors": {
      "bg": "#1d1a2b",
      "fg": "#b6ff2e",
      "accent": "#b6ff2e"
    },
    "weight": 1,
    "nameAs": "image",
    "nameImage": "assets/marcas/cambitos-nome-1797446177370.png",
    "nameScale": 75
  },
  "vaprala": {
    "enabled": false,
    "name": "VáPralá",
    "product": "Idiomas",
    "logo": "balao-aviao",
    "image": null,
    "colors": {
      "bg": "#1d5cff",
      "fg": "#ffffff",
      "accent": "#ff3b4f"
    },
    "weight": 1,
    "outline": 0
  },
  "coentro": {
    "enabled": true,
    "name": "Coentro Verde",
    "product": "Empório",
    "logo": "coentro",
    "image": "assets/marcas/coentro-1797447265847.png",
    "colors": {
      "bg": "#b6d78e",
      "fg": "#2f9e44",
      "accent": "#2f6b2f"
    },
    "weight": 1,
    "outline": 0,
    "logoScale": 90,
    "nameAs": "image",
    "nameImage": "assets/marcas/coentro-nome-1797447282082.png",
    "nameScale": 95
  },
  "marcaNova": {
    "enabled": true,
    "name": "Cordel e Carranca",
    "product": "Games",
    "logo": "",
    "image": "assets/marcas/marcaNova-1796937305058.png",
    "colors": {
      "bg": "#f6e3b4",
      "fg": "#ffffff",
      "accent": "#3b873d"
    },
    "weight": 3,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova-nome-1797434424642.png",
    "nameScale": 75,
    "logoScale": 95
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
    "weight": 3,
    "logoScale": 155,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova2-nome-1797432607665.png"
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
    "font": "caveat",
    "logoScale": 215,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova3-nome-1797432650172.png"
  },
  "marcaNova4": {
    "enabled": false,
    "name": "Piracanjuba",
    "product": "",
    "logo": "",
    "image": "assets/marcas/marcaNova4-1797430103995.png",
    "colors": {
      "bg": "#965327",
      "fg": "#5f2f0c",
      "accent": "#000000"
    },
    "weight": 1,
    "outline": 0,
    "removeBg": true,
    "logoScale": 100,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova4-nome-1797430753059.png",
    "nameScale": 80
  },
  "marcaNova5": {
    "enabled": true,
    "name": "Japa Night",
    "product": "",
    "logo": "",
    "image": "assets/marcas/marcaNova5-1796936679683.jpg",
    "colors": {
      "bg": "#ffffff",
      "fg": "#ff010b",
      "accent": "#ff010b"
    },
    "weight": 1,
    "removeBg": true,
    "logoScale": 105,
    "font": "marker",
    "outline": 0,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova5-nome-1797433965974.png",
    "nameScale": 90
  },
  "marcaNova6": {
    "enabled": true,
    "name": "Mariana Gusman",
    "product": "Beauty",
    "logo": "",
    "image": "assets/marcas/marcaNova6-1796937836613.jpg",
    "colors": {
      "bg": "#000000",
      "fg": "#ffffff",
      "accent": "#cc822e"
    },
    "weight": 1,
    "removeBg": true,
    "font": "lilita",
    "outline": 0,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova6-nome-1797434235472.jpg"
  },
  "marcaNova7": {
    "enabled": true,
    "name": "Futevôlei UP",
    "product": "Campeonato",
    "logo": "",
    "image": "assets/marcas/marcaNova7-1797434886895.png",
    "colors": {
      "bg": "#1d1a2b",
      "fg": "#ffffff",
      "accent": "#ffcf2e"
    },
    "weight": 3,
    "nameAs": "image",
    "nameImage": "assets/marcas/marcaNova7-nome-1797434901900.png",
    "nameScale": 85
  }
};
