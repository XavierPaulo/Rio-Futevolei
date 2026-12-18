// 5.0: tamanho dos banners das marcas na arena — dados puros, editados pelo editor de banners
// (docs/editor-banners.html), que regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro.
//
// placa     placas em volta da quadra: largura e altura (m), espaco entre uma placa e a outra (m) e
//           base = altura da base da placa acima da areia (m; 0 = encostada na areia)
// faixa     faixa puxada pelo avião: largura e altura (m)
// bandeira  bandeirinha no poste da rede: largura e altura (m); soLogo = só a logo da marca (sem nome nem descrição)
export default {
  "placa": {
    "largura": 3,
    "altura": 1,
    "espaco": 0,
    "base": 0
  },
  "faixa": {
    "largura": 15,
    "altura": 3
  },
  "bandeira": {
    "largura": 1.35,
    "altura": 0.92,
    "soLogo": true
  }
};
