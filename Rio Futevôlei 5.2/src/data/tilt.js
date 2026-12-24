// Golpes do jogo (5.0: toda partida usa estas bolas) — dados puros, editados no Editor de golpes (aba "Golpes do jogo").
//
// ground / air: a bola de cada botão no chão e no ar
//   A (□ no PS, X no Xbox) · B (○ no PS, B no Xbox)
//   name   nome da bola (aparece no aviso da pausa)
//   dist   distância (m) do atleta ao centro da área, na direção da seta
//   radius raio (m) da área onde a bola cai (a Precisão do atleta encolhe)
//   apex   altura máxima (m) · model / pace: modelo físico e velocidade da bola (como nos golpes)
//   angle  (só air.A) ângulo de saída em graus: a altura máxima sai dele e da distância
//   reach  5.0: alcance da hitbox para a frente e para trás (m) desta bola (sem valor: o da Partida)
//   air.B  5.0: mirado como os outros (pausa e seta); o próximo toque do time ganha o bônus do passe no ar
// Quais especiais existem e o tipo de cada um ficam em src/data/partida5.js → especiais (LB / RB, um toque;
//   o nível vem da barra). O nome do golpe em cada toque vem das partes da hitbox (partida5.js → golpesZona).
// specialDefs: a trajetória de cada especial
//   name, dist, apex, launch (só cravada), bend (curva lateral), model, pace · reach = alcance frente/trás (m)
//   (a área onde cai = a da bola simples × o nível; a altura da hitbox = partida5.js → hitboxEspecial)
// carrinho: o carrinho (Y / △) — sem pausa e sem seta, vai reto rumo à rede (mesmos campos)
// banana / bananaChance (5.0, em ground/air, specialDefs e carrinho): Banana Shot do golpe (curva lateral).
//   banana true = pode sair em Banana Shot com bananaChance % (0 a 100) de chance em cada toque, no lugar
//   da chance da parte da hitbox · false = nunca · sem valor = como antes (X pela parte da hitbox; B,
//   especiais e carrinho nunca). A curva é a bananaCurva do editor da Partida.
// hitboxMaster (5.2): master das hitboxes — multiplica o tamanho da hitbox de todos os golpes (alcance
//   para a frente/trás e largura para os lados; as alturas não mudam), dos jogadores e da CPU. 1 = como antes.
// alturaVariacao (5.2): assinatura de altura, em % — a altura máxima (apex) de cada golpe é a média, e a bola
//   nunca passa dela mais que isto, para cima ou para baixo (força, bônus, parte da hitbox e regra da fita).
//   No X do ar a média é a altura que o editor mostra (sai do ângulo). Bola curta demais para passar a fita
//   dentro do limite bate na rede. Não vale para os saques.
export default {
  "alturaVariacao": 30,
  "hitboxMaster": 1.3,
  "ground": {
    "A": {
      "name": "Bola rápida",
      "dist": 9,
      "radius": 1.7,
      "apex": 2.8,
      "model": "arrasto",
      "pace": "rapida",
      "reach": 1.2
    },
    "B": {
      "name": "Bola precisa",
      "dist": 3.6,
      "radius": 0.6,
      "apex": 3.5,
      "model": "backspin",
      "pace": "lenta",
      "reach": 1.35
    }
  },
  "air": {
    "A": {
      "name": "Cortada",
      "dist": 6.3,
      "radius": 1.7,
      "angle": 31,
      "model": "topspin",
      "pace": "forte",
      "reach": 1.2
    },
    "B": {
      "name": "Passe no ar",
      "dist": 5.2,
      "radius": 1,
      "apex": 4.5,
      "model": "backspin",
      "pace": "normal",
      "reach": 1.6
    }
  },
  "specialDefs": {
    "bicicleta": {
      "name": "Meia Bicicleta",
      "dist": 10,
      "apex": 2.6,
      "launch": 0,
      "bend": 0,
      "model": "topspin",
      "pace": "normal",
      "reach": 1.75
    },
    "meiaBicicleta": {
      "name": "Bicicleta",
      "dist": 8,
      "apex": 2.7,
      "launch": 0,
      "bend": 1.6,
      "model": "sidespin",
      "pace": "normal",
      "reach": 1.75
    },
    "sharkSupremo": {
      "name": "Shark Attack Supremo",
      "dist": 7.6,
      "apex": 2.25,
      "launch": 0,
      "bend": 0,
      "model": "largadinha",
      "pace": "ultra",
      "reach": 1.75
    },
    "pingoPipoca": {
      "name": "Bico",
      "dist": 5.5,
      "apex": 4.8,
      "launch": 0,
      "bend": 0,
      "model": "flutuante",
      "pace": "ultra",
      "reach": 1.5
    },
    "sarrada": {
      "name": "Sarrada",
      "dist": 3.4,
      "apex": 4.4,
      "launch": 0,
      "bend": 0,
      "model": "balistica",
      "pace": "normal",
      "reach": 2.55
    },
    "escorpiao": {
      "name": "Escorpião",
      "dist": 2.4,
      "apex": 4.6,
      "launch": 0,
      "bend": 0,
      "model": "balistica",
      "pace": "normal",
      "reach": 2.15
    },
    "ondaBarra": {
      "name": "Onda da Barra",
      "dist": 11,
      "apex": 2.4,
      "launch": 0,
      "bend": 0,
      "model": "topspin",
      "pace": "rapida",
      "reach": 1.8
    },
    "pedradaLeme": {
      "name": "Pedrada do Leme",
      "dist": 5.5,
      "apex": 2.2,
      "launch": 5,
      "bend": 0,
      "model": "cravada",
      "pace": "normal",
      "reach": 1.7
    },
    "porDoSol": {
      "name": "Pôr do Sol de Ipanema",
      "dist": 9.5,
      "apex": 6.5,
      "launch": 0,
      "bend": 0,
      "model": "balao",
      "pace": "lenta",
      "reach": 1.75
    },
    "bondinho": {
      "name": "Bondinho",
      "dist": 4.2,
      "apex": 4.5,
      "launch": 0,
      "bend": 0,
      "model": "largadinha",
      "pace": "lenta",
      "reach": 1.75
    },
    "toqueClasse": {
      "name": "Toque de Classe",
      "dist": 7,
      "apex": 3,
      "launch": 0,
      "bend": 0,
      "model": "backspin",
      "pace": "normal",
      "reach": 1.75
    },
    "asaDelta": {
      "name": "Asa-Delta",
      "dist": 10,
      "apex": 3.2,
      "launch": 0,
      "bend": 2,
      "model": "sidespin",
      "pace": "normal",
      "reach": 1.8
    },
    "pontal": {
      "name": "Pedra do Pontal",
      "dist": 8,
      "apex": 1.9,
      "launch": 0,
      "bend": 0,
      "model": "arrasto",
      "pace": "rapida",
      "reach": 1.75
    },
    "freguesia": {
      "name": "Rasteira da Freguesia",
      "dist": 6,
      "apex": 2,
      "launch": 0,
      "bend": 0,
      "model": "arrasto",
      "pace": "rapida",
      "reach": 1.9
    },
    "aterro": {
      "name": "Aterro Supremo",
      "dist": 7,
      "apex": 2.5,
      "launch": 7,
      "bend": 0,
      "model": "cravada",
      "pace": "rapida",
      "reach": 1.75
    },
    "mareBaia": {
      "name": "Maré da Baía",
      "dist": 12,
      "apex": 3,
      "launch": 0,
      "bend": 1.8,
      "model": "sidespin",
      "pace": "normal",
      "reach": 1.8
    },
    "naFita": {
      "name": "LOB",
      "dist": 12.5,
      "apex": 2.9,
      "launch": 0,
      "bend": 0,
      "model": "balao",
      "pace": "ultra",
      "reach": 1.75
    },
    "pingoOmbro": {
      "name": "Pingo Envenenado",
      "dist": 2.4,
      "apex": 2.5,
      "launch": 0,
      "bend": -1.2,
      "model": "balistica",
      "pace": "forte",
      "reach": 1.75
    }
  },
  "carrinho": {
    "dist": 2.6,
    "radius": 2,
    "apex": 3.8,
    "launch": 0,
    "bend": 0,
    "model": "balistica",
    "pace": "normal",
    "band": [
      0,
      1
    ],
    "reach": 1.65
  }
};
