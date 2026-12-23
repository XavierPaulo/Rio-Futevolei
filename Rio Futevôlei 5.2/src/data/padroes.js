// 5.2: Padrões — os valores das opções quando o jogo abre sem configurações salvas (jogador novo ou
// navegador limpo). Quem já mudou alguma opção continua com as suas (guardadas no aparelho).
// Lido por src/ui/settings.js (aplicaPadroes); editor: docs/editor-padroes.html (POST /api/dados/padroes).
//   ligado     false = ignora este arquivo (volta aos padrões escritos no código)
//   controles  p1 / p2: 'ps' | 'xbox' | 'keyboard' (Configurações → Controles)
//   visual     camera: 'follow' | 'fixed' · art: 'colagem' | 'pincel' | 'cartoon' (fora do menu desde 18/12)
//              fundoPausa: 0 a 10 (0% a 100%) ou null = o de fábrica (partida5.js → pausaTecnica.filtro.opacidade)
//   audio      ambiente / musica / efeitos: 0 a 10 ou null = o de musica.js → masters (editor de sons)
//   ajudas     assists, legend, hitbox, tossAuto, cpuDebug: true | false (Configurações → Ajudas)
//   exibicao   exhPoints, exhArena, exhWeather, teamSize, control1, cpuLevel, cpuPerAthlete, exhToss, exhItems,
//              exhPausa (3, 6, 9, 12, 15 ou 18; null = o de partida5.js → pausaTecnica.trocaLado)
//   celular    o que muda no celular/tablet (por cima de exibicao): control1, exhWeather
// Depois da linha do export: JSON puro.
export default {
  "ligado": true,
  "controles": {
    "p1": "xbox",
    "p2": "xbox"
  },
  "visual": {
    "camera": "follow",
    "art": "colagem",
    "fundoPausa": 6
  },
  "audio": {
    "ambiente": null,
    "musica": null,
    "efeitos": null
  },
  "ajudas": {
    "assists": true,
    "legend": false,
    "hitbox": true,
    "tossAuto": false,
    "cpuDebug": false
  },
  "exibicao": {
    "exhPoints": 12,
    "exhArena": "copacabana",
    "exhWeather": "aleatorio",
    "teamSize": 2,
    "control1": "own",
    "cpuLevel": 5,
    "cpuPerAthlete": false,
    "exhToss": "auto",
    "exhItems": [
      "mate",
      "suco",
      "brownie",
      "sanduiche",
      "protetor"
    ]
  },
  "celular": {
    "control1": "own",
    "exhWeather": "aleatorio"
  }
};
