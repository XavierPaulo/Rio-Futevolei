// 5.0: regras da partida — hitbox em 3 partes, golpes de cada parte, especiais de 50% e 100%,
// formações (Select), saque e tempos dos botões. Editado pelo editor da partida
// (docs/editor-partida.html), que regrava o arquivo a partir da linha do export: o que vem depois
// dela é JSON puro.
//   alturaAtleta   altura padrão do atleta (m): as partes da hitbox são frações da altura de cada um
//   alturas        altura própria de cada atleta (id → m); os do Criar Jogador guardam a deles.
//                  Muda a hitbox e o tamanho do desenho na quadra
//   zonas          inferior / tronco / superior: "ate" = até que fração da altura (a inferior começa
//                  no pé; cada uma começa onde a anterior acaba), cor no jogo e no editor;
//                  efeito = o que a parte faz na bola: altura (× apex), precisao (fração a menos no raio
//                  da área onde cai), forca (× velocidade), distancia (× distância da bola do botão) e banana
//                  (chance de Banana Shot, curva lateral; só no ataque X, nunca no passe B)
//   bananaCurva    quanto a bola do Banana Shot curva para o lado (m, no meio do caminho)
//   bananaAlvos    ajuda visual do Banana Shot: cada um dos 2 alvos falsos fica entre min e max m do alvo
//                  verdadeiro, em linha reta (sem área), cada um com a sua trajetória
//   bonusPasse     a cada passe antes do ataque, + esta fração de precisão e força (acumula: com 0.25, +25% no
//                  2º toque e +50% no 3º)
//   bonusPassePulo passe com B no ar (mirado): o próximo toque do time ganha + esta fração de precisão e força,
//                  somada ao bonusPasse
//   bonusAcumula   5.2: true = os extras (bonusPassePulo e defesaEspecial.bonus) da recepção e da levantada somam
//                  e chegam ao ataque; false = cada extra vale só no toque seguinte (como antes de 24/12)
//   contraEspecial 5.0: especial de ataque só é pego com especial de defesa. Quem toca a bola de um especial de
//                  ataque do adversário com qualquer outra coisa (golpe normal, carrinho ou especial de ataque) é
//                  empurrado para trás: distanciaMax (m) − forca × reducaoPorPonto (m), nunca menos que distanciaMin,
//                  em tempo (s); e a bola sai espirrada (direção sorteada, sem mira): cai a até raio m de quem tocou,
//                  com altura máxima sorteada entre alturaMin e alturaMax (m). O toque conta. aviso = texto na tela.
//                  ativo = false desliga a regra (volta a ser como antes). tonto = s parado depois do empurrão
//                  (de joelhos se levantando; 0 = sem tempo parado). cambaleio = false tira a animação de
//                  cambalear para trás com cara de tonto durante o empurrão
//   choqueCarrinho 5.2: os dois parceiros da mesma dupla de carrinho ao mesmo tempo e as hitboxes do carrinho se tocam:
//                  os dois são atirados para lados opostos (um para longe do outro) por distancia m em tempo s e ficam
//                  deitados como no fim do carrinho (mesma recuperação). ativo = false desliga a regra
//   incapacitado   5.0: animação de quem não pode se mover depois de um especial pulando ou de um carrinho: deitado
//                  (fração do tempo no chão), depois de joelhos se levantando. ativo = false = deitado o tempo todo.
//                  pulo = true: também no tempo parado depois de qualquer pulo (aterrissagem)
//   aterrissagem   depois de um pulo, o atleta fica parado ao tocar o chão: max (s, agilidade 1) − porPonto
//                  por ponto de agilidade acima de 1, nunca menos que min (s); arredonda em 0,00 s
//   pausaTecnica   5.2: trocaLado = pontos corridos (somando as duas duplas) para a troca de lado fora do Campeonato
//                  (padrão 6; o Campeonato usa os da aba Campeonato). Pausa técnica da Exibição no guarda-sol: na troca de lado cada dupla anda até um banco (guarda-sol +
//                  cadeiras de praia) do lado em que vai jogar o próximo período, senta com um copo de mate ou suco na mão
//                  e a tela da pausa fica por cima da cena; no Pronto!, levantam e vão para o lado novo.
//                  ligado (false = como era: tela cobrindo a quadra e atletas parados), cenaVisivel (false = fundo da
//                  tela como era, mesmo com o banco), distancia (m da rede até o meio do banco), frente (m: z do banco;
//                  a linha de fora da quadra é 4,5), espaco (m entre as cadeiras), escalaCadeira, giroCadeira (graus em
//                  volta do eixo de pé) e inclinaCadeira (graus para trás) — os três também no Editor de posição, escalaGuardaSol,
//                  velocidade (m/s andando até o banco e de volta), guardaSol [esquerda, direita] (cor do guarda-sol,
//                  0–5), filtro (cor e opacidade padrão do filtro levinho que cobre a cena na tela da pausa, menos o
//                  banco e os atletas; o jogador ajusta a opacidade em Configurações → Visual e câmera → Fundo da pausa
//                  técnica), cadeira [esquerda, direita] (cor da lona, 0–5: as 6 cores do editor de Arena), porArena (frente
//                  própria de uma arena, ex. urca2), copo (ligado, tamanho, cor do mate e do suco; dx/dy = px do item em
//                  relação à mão, no desenho de 256 px: dx + = para a frente, dy + = para cima), sentado (onde o atleta senta
//                  em relação ao meio da cadeira: frente m para onde olha, profundidade m para a câmera, altura m) —
//                  sentado e copo.dx/dy no Editor de posição da pausa técnica (docs/editor-posicao.html)
//   publico        5.0: público no fundo da quadra (lado do mar) durante a partida: andando (quantos passam
//                  andando), assistindo (quantos ficam parados olhando a bola; vibram a cada ponto por vibrar s),
//                  distancia (m do centro até a fila de quem assiste), largura (m da fila), velocidade (m/s de quem
//                  anda), quadros (de cada movimento: passada e respiração; vibrando usa a metade; cada pessoa é
//                  desenhada uma vez no começo da partida). Só atletas dos CTs, nunca quem está jogando.
//                  ligado = false tira o público; celular = false tira só no celular / tablet (5.0). Código em src/scene/torcida.js
//   controle       aba Controle do editor (só existe o modo de controle Padrão: LB / RB especiais,
//                  LT / RT trocam, Select formação): desenho (arte do joystick
//                  na tela de Comandos: mostrar, imagem, largura/altura da imagem em px e pontos
//                  = botão → [x, y] em px da imagem, onde vai o ícone; y negativo = acima da imagem),
//                  menuSegurar (s segurando Start nos menus = Pronto! direto),
//                  botoes (ação do jogo → botão do controle, pelo índice padrão:
//                  0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 View · 9 Menu · 10 LS · 11 RS),
//                  andar (velocidade m/s, aceleracao), pulo (forca = velocidade de subida m/s),
//                  carrinho (velocidade m/s, duracao s, recuperacao s) e mira (segurar X/B: pausaMax s, andarSegurando ×,
//                  cameraLenta × (5.2: velocidade de tudo enquanto mira — bola, atletas, animações, público, praia e
//                  cenário; a seta e a câmera ficam normais; 0 = tudo parado),
//                  alcance m; a mira Padrão (a antiga Seta Oculta): a seta parte da direção do analógico, só aparece
//                  quando o direcional aponta e gira dali)
//                  mira.seta.A / .B / .S (aba "Setas de ataque" do editor): cada seta (A ataque, B defesa, S especial)
//                  com os seus valores — cor (seta e área), giro °/s, crescimento (inicio → fim × a distância da bola em
//                  tempo s, progresso (t/tempo)^curva; área de areaInicio a areaFim × o raio), tremor da câmera
//                  (tremorMax enquanto cresce, some em tremorSome s), largura m, ponta (pontaComprimento m, pontaFracao,
//                  pontaLargura × corpo + pontaExtra m), comprimentoMin m, recuoPonta (× raio), opacidade, areaOpacidade,
//                  aroOpacidade, aroEspessura (× raio), aparecer / sumir (s para a seta inteira aparecer e sumir aos
//                  poucos; 0 = de uma vez), origem da rotação ('atleta' = pés, 'bola' = chão embaixo da
//                  bola) e afastamento (m entre a origem e o começo da seta, só visual)
//   aproximacao    bola entrou na hitbox longe do corpo: o atleta desliza até ela antes do toque — perto (m: a
//                  esta distância ou menos não desliza), velocidade (m/s), min e max (s de deslize)
//   caraOuCoroa    sorteio no início da partida (e do set decisivo): quem ganha escolhe o saque ou o lado; o outro
//                  escolhe o que sobrou. cpuSaque = chance da CPU (ganhando) escolher o saque em vez do lado
//   rede           limiteBola = fração da bola que pode passar da rede para o atleta ainda tocar nela (0.1 = 10%)
//   aposToque      opacidade do atleta que acabou de tocar e não pode tocar de novo (dupla/trinca), até o
//                  parceiro tocar ou a bola passar a rede
//   hitboxVisual   5.2: opacidade = multiplicador da transparência das 3 partes da hitbox na partida (1 = como era;
//                  0 = invisíveis); telaEscura = opacidade da tela escura da pausa quando a bola entra na hitbox (0.7)
//   campeonato     Modo Campeonato (regras oficiais, mata-mata de 8 duplas): quartas (chave 1) / semifinal
//                  (chave 2) / terceiro = set único (pontos, trocaLado a cada N pontos somados), final = melhor de 3
//                  (sets, trocaLado de cada set), diferença de 2; temposTecnicos por dupla na partida; premios em
//                  R$ (1º, 2º, 3º); arena; clima ('aleatorio', 'nenhum', 'chuva'…); dificuldades = nível das CPUs
//                  na chave 1, 2 e 3 (Escada; o Aleatório sorteia entre o menor e o maior). grupos, pontosTabela e
//                  nivelVariacao: só para campeonatos antigos (fase de grupos), salvos antes do mata-mata
//   golpesZona     zona → toque (1, 2, 3) → golpes possíveis { nome, anim, chance (peso) }
//                  anim: kick, poke, thigh (coxa), chest, shoulder, header
//   especiais      id → { tipo: ataque | defesa, ativo } — na seleção, cada atleta escolhe um especial
//                  de ataque (LB) e um de defesa (RB), com um toque; o nível (50% ou 100%) vem da barra e
//                  LT / RT trocam o especial na partida
//   trocaEspeciais na troca de lado, a tela "Troque os especiais" (os atletas das duplas dos jogadores, o parceiro
//                  da CPU também, escolhendo entre todos os especiais ligados): exibicao / campeonato = ligado
//                  (true) ou desligado (false). No Modo História a troca de lado já tem a sua tela (só os aprendidos)
//   custo          quanto da barra cada nível gasta (e precisa ter)
//   barra          5.0: quanto a barra de especial enche: porToque = a cada toque (ataque e defesa valem o mesmo),
//                  porPonto = a cada ponto ganho (0 = desligado: o ponto não dá barra, senão quem só ataca enche mais
//                  rápido). Os dois são multiplicados pelo Pique do atleta (atributos.pique.barraEspecial)
//   niveis         força, precisão e hitbox do especial por nível (hitbox = tamanho da hitbox do especial, 1 = inteira):
//                  area = fração do raio da área onde a bola cai
//                  (1 = a da bola simples do tipo: X para ataque, B para defesa), velocidade = × na bola
//                  (o golpe simples é × 1)
//   hitboxEspecial a hitbox inteira dos especiais: do pé até "ate" × altura
//   defesaEspecial nível do botão (50 / 100) → a "levantada perfeita": a defesa especial no 1º/2º toque vai
//                  direto no parceiro (sem mira) e o próximo toque dele ganha + bonus de precisão e força
//                  (soma ao bonusPasse) e a hitbox × hitbox
//   armado         s que o especial fica armado depois de soltar o LB / RB (sai na direção automática)
//   previaEspeciais 5.0: prévia em loop de cada especial (movimento do atleta, hitbox e trajetória da bola) —
//                  selecao = na tela de especiais (entre a escolha dos atletas e o VS), pausa = na troca de lado
//                  ("Troque os especiais") e na pausa técnica; velocidade = × da animação; espera = s parado no fim
//                  antes de repetir; hitbox / trajetoria / areaQueda = mostrar ou não cada ajuda
//   formacoes      Select troca, nesta ordem; posições (m) da rede (x) e do meio (z, + = lado da câmera)
//                  de quem fica na rede e de quem fica no fundo; "recebendo" = no saque do adversário.
//                  divisao = de quem é a bola que vem do adversário: "proximo" (de quem está mais perto),
//                  "lados" (cada um cobre o seu lado: mar / orla) ou "frenteFundo" (um cobre a frente, o outro o fundo)
//   formacaoSocorro 5.0: na divisão "lados" / "frenteFundo", a chance (0 a 1) do parceiro se meter e salvar a bola
//                  que é da área do outro, quando está pelo menos "vantagem" m mais perto dela que o dono da área
//                  (ou quando o dono está caído). inverterAoVoltar = ao voltar a uma formação (Select), os dois
//                  trocam de posição em relação à última vez nela (ex.: quem estava no mar vai para a orla)
//   historia       Modo História: especiais que a Giulia e a Zefa sabem no início (inicio), os que o
//                  campeonato do CT da Urca ensina e os que cada uma das 10 vitórias do Rio Futevôlei
//                  ensina ({ quem: giulia | zefa, especial: id | null }); só os ativos entram no jogo
//   saque          forte (X) e viagem (B), cada um: o LS desloca o alvo até "profundidade" m (frente/trás) e "lateral" m
//                  (lados); forca (× velocidade: 0,1 = +10%) e banana (chance de Banana Shot, 0 a 1)
//   tutorial       lições do Tutorial (menu inicial e Modo História), em ordem; cada uma: titulo, texto ({A} {B} {C} {D} {L} {R}
//                  {L2} {R2} {sel} viram os ícones do controle), repeticoes (quantas vezes fazer para concluir); fim = o cartão
//                  final. As lições "parceiro" e "noAr" são em dupla (a parceira é da CPU). freio = segundos em que o
//                  tempo do jogo desacelera até parar ao concluir uma lição (0 = para na hora)
//   atributos      o que cada atributo (1 a 10) faz no jogo: valor = base (com o atributo em 5) + (atributo − 5) ×
//                  porPonto. forca.velocidadeBola (× na velocidade da bola dos golpes e do saque) · agilidade
//                  .velocidadeQuadra (× na corrida) e .recuperacao (× no tempo para voltar a agir depois do golpe,
//                  do carrinho e da queda; menor = melhor) · precisao.erroMira (fração do raio da área onde a bola
//                  cai: 0 = no centro, 1 = na borda) · pique.barraEspecial (× no que a barra enche) e .notaRuim
//                  (× no empurrão / queda das notas ruins)
export default {
  "choqueCarrinho": {
    "ativo": true,
    "distancia": 2,
    "tempo": 0.35
  },
  "atributos": {
    "forca": {
      "velocidadeBola": {
        "base": 0.8,
        "porPonto": 0.11900000000000001
      }
    },
    "agilidade": {
      "velocidadeQuadra": {
        "base": 0.865,
        "porPonto": 0.03
      },
      "recuperacao": {
        "base": 1.05,
        "porPonto": -0.02
      }
    },
    "precisao": {
      "erroMira": {
        "base": 0.4167,
        "porPonto": -0.1
      }
    },
    "pique": {
      "barraEspecial": {
        "base": 1,
        "porPonto": 0.08
      },
      "notaRuim": {
        "base": 1,
        "porPonto": -0.08
      }
    }
  },
  "alturaAtleta": 1.85,
  "alturas": {
    "giulia": 1.65,
    "tom": 1.9,
    "nando": 1.8,
    "zefa": 1.83
  },
  "zonas": {
    "inferior": {
      "nome": "Inferior",
      "ate": 0.4,
      "cor": "#3d8bff",
      "efeito": {
        "altura": -0.1,
        "precisao": -0.1,
        "forca": -0.2,
        "distancia": 0.3,
        "banana": 0.75
      }
    },
    "tronco": {
      "nome": "Tronco",
      "ate": 0.92,
      "cor": "#ffc21a",
      "efeito": {
        "altura": 0,
        "precisao": 0,
        "forca": 0,
        "distancia": 0.15,
        "banana": 0.4
      }
    },
    "superior": {
      "nome": "Superior",
      "ate": 1.38,
      "cor": "#ff3b4f",
      "efeito": {
        "altura": 0.1,
        "precisao": 0.1,
        "forca": 0.2,
        "distancia": 0,
        "banana": 0
      }
    }
  },
  "golpesZona": {
    "superior": {
      "1": [
        {
          "nome": "Domínio de cabeça",
          "anim": "header",
          "chance": 100
        }
      ],
      "2": [
        {
          "nome": "Levantada de cabeça",
          "anim": "header",
          "chance": 100
        }
      ],
      "3": [
        {
          "nome": "Cabeçada",
          "anim": "header",
          "chance": 100
        }
      ]
    },
    "tronco": {
      "1": [
        {
          "nome": "Domínio de peito",
          "anim": "chest",
          "chance": 50
        },
        {
          "nome": "Domínio de ombro",
          "anim": "shoulder",
          "chance": 50
        }
      ],
      "2": [
        {
          "nome": "Levantada de peito",
          "anim": "chest",
          "chance": 50
        },
        {
          "nome": "Levantada de ombro",
          "anim": "shoulder",
          "chance": 50
        }
      ],
      "3": [
        {
          "nome": "Peito",
          "anim": "chest",
          "chance": 50
        },
        {
          "nome": "Ombro",
          "anim": "shoulder",
          "chance": 50
        }
      ]
    },
    "inferior": {
      "1": [
        {
          "nome": "Domínio de pé",
          "anim": "poke",
          "chance": 50
        },
        {
          "nome": "Domínio de coxa",
          "anim": "thigh",
          "chance": 50
        }
      ],
      "2": [
        {
          "nome": "Levantada de pé",
          "anim": "poke",
          "chance": 50
        },
        {
          "nome": "Levantada de coxa",
          "anim": "thigh",
          "chance": 50
        }
      ],
      "3": [
        {
          "nome": "Chute colocado",
          "anim": "kick",
          "chance": 100
        }
      ]
    }
  },
  "especiais": {
    "naFita": {
      "tipo": "ataque",
      "ativo": true
    },
    "pingoPipoca": {
      "tipo": "ataque",
      "ativo": true
    },
    "sharkSupremo": {
      "tipo": "ataque",
      "ativo": true
    },
    "pingoOmbro": {
      "tipo": "ataque",
      "ativo": true
    },
    "meiaBicicleta": {
      "tipo": "defesa",
      "ativo": true
    },
    "sarrada": {
      "tipo": "defesa",
      "ativo": true
    },
    "bicicleta": {
      "tipo": "defesa",
      "ativo": true
    },
    "escorpiao": {
      "tipo": "defesa",
      "ativo": true
    },
    "ondaBarra": {
      "tipo": "ataque",
      "ativo": false
    },
    "pedradaLeme": {
      "tipo": "ataque",
      "ativo": false
    },
    "porDoSol": {
      "tipo": "ataque",
      "ativo": false
    },
    "bondinho": {
      "tipo": "ataque",
      "ativo": false
    },
    "toqueClasse": {
      "tipo": "ataque",
      "ativo": false
    },
    "asaDelta": {
      "tipo": "defesa",
      "ativo": false
    },
    "pontal": {
      "tipo": "ataque",
      "ativo": false
    },
    "freguesia": {
      "tipo": "defesa",
      "ativo": false
    },
    "aterro": {
      "tipo": "ataque",
      "ativo": false
    },
    "mareBaia": {
      "tipo": "defesa",
      "ativo": false
    }
  },
  "trocaEspeciais": {
    "exibicao": false,
    "campeonato": true
  },
  "custo": {
    "50": 50,
    "100": 100
  },
  "barra": {
    "porToque": 9,
    "porPonto": 3
  },
  "niveis": {
    "50": {
      "area": 0.7,
      "velocidade": 1.25,
      "hitbox": 0.8
    },
    "100": {
      "area": 0.45,
      "velocidade": 1.45,
      "hitbox": 1
    }
  },
  "hitboxEspecial": {
    "ate": 1.4
  },
  "defesaEspecial": {
    "50": {
      "bonus": 0.35,
      "hitbox": 1.15
    },
    "100": {
      "bonus": 0.7,
      "hitbox": 1.3
    }
  },
  "armado": 1.2,
  "contraEspecial": {
    "ativo": true,
    "distanciaMax": 4,
    "reducaoPorPonto": 0.25,
    "distanciaMin": 0.5,
    "tempo": 0.45,
    "raio": 6,
    "alturaMin": 2,
    "alturaMax": 5,
    "aviso": "ESPIRROU!",
    "tonto": 0.6,
    "cambaleio": true
  },
  "incapacitado": {
    "ativo": true,
    "deitado": 0.3,
    "pulo": true
  },
  "previaEspeciais": {
    "selecao": true,
    "pausa": true,
    "velocidade": 1,
    "espera": 0.6,
    "hitbox": true,
    "trajetoria": true,
    "areaQueda": true
  },
  "formacaoSocorro": {
    "chance": 0.35,
    "vantagem": 1.2,
    "inverterAoVoltar": true
  },
  "formacoes": [
    {
      "nome": "Lado a lado",
      "divisao": "lados",
      "rede": {
        "x": 4.3,
        "z": -2.1
      },
      "fundo": {
        "x": 4.3,
        "z": 2.1
      },
      "recebendo": {
        "rede": {
          "x": 5.4,
          "z": -2.1
        },
        "fundo": {
          "x": 5.4,
          "z": 2.1
        }
      }
    },
    {
      "nome": "Rede e fundo",
      "divisao": "proximo",
      "rede": {
        "x": 2.3,
        "z": -1.2
      },
      "fundo": {
        "x": 6.1,
        "z": 1.4
      },
      "recebendo": {
        "rede": {
          "x": 3.2,
          "z": -1.6
        },
        "fundo": {
          "x": 6.4,
          "z": 1.6
        }
      }
    },
    {
      "nome": "Diagonal",
      "divisao": "proximo",
      "rede": {
        "x": 2.8,
        "z": 2.4
      },
      "fundo": {
        "x": 6.3,
        "z": -2.4
      },
      "recebendo": {
        "rede": {
          "x": 3.6,
          "z": 2.2
        },
        "fundo": {
          "x": 6.5,
          "z": -2.2
        }
      }
    }
  ],
  "saque": {
    "forte": {
      "profundidade": 3.2,
      "lateral": 3.8,
      "forca": 0.2,
      "banana": 0.05
    },
    "viagem": {
      "profundidade": 1.1,
      "lateral": 2.7,
      "forca": 0,
      "banana": 1
    }
  },
  "historia": {
    "inicio": {
      "giulia": [
        "bicicleta"
      ],
      "zefa": [
        "meiaBicicleta"
      ]
    },
    "campeonatoUrca": [
      {
        "quem": "giulia",
        "especial": "sharkSupremo"
      },
      {
        "quem": "giulia",
        "especial": "pingoPipoca"
      }
    ],
    "rio": [
      {
        "quem": "giulia",
        "especial": "naFita"
      },
      {
        "quem": "giulia",
        "especial": null
      },
      {
        "quem": "giulia",
        "especial": "sarrada"
      },
      {
        "quem": "giulia",
        "especial": null
      },
      {
        "quem": "giulia",
        "especial": "pingoOmbro"
      },
      {
        "quem": "giulia",
        "especial": null
      },
      {
        "quem": "giulia",
        "especial": "escorpiao"
      },
      {
        "quem": "giulia",
        "especial": null
      },
      {
        "quem": "giulia",
        "especial": null
      },
      {
        "quem": "giulia",
        "especial": null
      }
    ]
  },
  "bonusPasse": 0.12,
  "bonusPassePulo": 0.25,
  "bonusAcumula": true,
  "bananaCurva": 1.4,
  "bananaAlvos": {
    "min": 0.8,
    "max": 2.5
  },
  "aterrissagem": {
    "max": 2,
    "porPonto": 0.2044,
    "min": 0.16
  },
  "controle": {
    "desenho": {
      "mostrar": true,
      "imagem": "assets/ui/controle.png",
      "largura": 1518,
      "altura": 993,
      "pontos": {
        "0": [
          1163,
          373
        ],
        "1": [
          1258,
          282
        ],
        "2": [
          1062,
          282
        ],
        "3": [
          1157,
          190
        ],
        "4": [
          352,
          58
        ],
        "5": [
          1166,
          58
        ],
        "6": [
          300,
          -40
        ],
        "7": [
          1218,
          -40
        ],
        "8": [
          613,
          255
        ],
        "9": [
          907,
          255
        ],
        "10": [
          383,
          270
        ],
        "11": [
          960,
          478
        ],
        "dpad": [
          565,
          490
        ]
      }
    },
    "botoes": {
      "A": 2,
      "B": 1,
      "C": 0,
      "D": 3,
      "L": 4,
      "R": 5,
      "L2": 6,
      "R2": 7,
      "start": 9
    },
    "menuSegurar": 2,
    "andar": {
      "velocidade": 5.4,
      "aceleracao": 38
    },
    "pulo": {
      "forca": 5.4
    },
    "carrinho": {
      "velocidade": 7,
      "duracao": 0.3,
      "recuperacao": 0.6
    },
    "mira": {
      "pausaMax": 3,
      "cameraLenta": 0.02,
      "andarSegurando": 0.75,
      "alcance": 1.35,
      "seta": {
        "A": {
          "cor": "#ff8a1f",
          "giro": 104,
          "inicio": 0.4,
          "fim": 1.3,
          "tempo": 0.8,
          "curva": 1,
          "areaInicio": 0.8,
          "areaFim": 1.3,
          "tremorMax": 0.05,
          "tremorSome": 0.5,
          "largura": 0.8,
          "pontaComprimento": 1.15,
          "pontaFracao": 0.4,
          "pontaLargura": 1.6,
          "pontaExtra": 0.3,
          "comprimentoMin": 0.8,
          "recuoPonta": 0.5,
          "opacidade": 0.6,
          "areaOpacidade": 0.85,
          "aroOpacidade": 1,
          "aroEspessura": 0.08,
          "aparecer": 0.4,
          "sumir": 0.1,
          "origem": "atleta",
          "afastamento": 0.7
        },
        "B": {
          "cor": "#b45cff",
          "giro": 250,
          "inicio": 0.5,
          "fim": 1.33,
          "tempo": 0.8,
          "curva": 2,
          "areaInicio": 1.09,
          "areaFim": 2.07,
          "tremorMax": 0.05,
          "tremorSome": 0.5,
          "largura": 0.5,
          "pontaComprimento": 0.9,
          "pontaFracao": 0.4,
          "pontaLargura": 2.2,
          "pontaExtra": 0.3,
          "comprimentoMin": 0.8,
          "recuoPonta": 0.5,
          "opacidade": 0.6,
          "areaOpacidade": 0.85,
          "aroOpacidade": 1,
          "aroEspessura": 0.08,
          "aparecer": 0.4,
          "sumir": 0.1,
          "origem": "atleta",
          "afastamento": 0.75
        },
        "S": {
          "cor": "#ffffff",
          "giro": 260,
          "inicio": 0.3,
          "fim": 1.2,
          "tempo": 0.8,
          "curva": 2,
          "areaInicio": 1.33,
          "areaFim": 0.68,
          "tremorMax": 0.08,
          "tremorSome": 0.5,
          "largura": 0.45,
          "pontaComprimento": 0.9,
          "pontaFracao": 0.4,
          "pontaLargura": 2.2,
          "pontaExtra": 0.3,
          "comprimentoMin": 0.8,
          "recuoPonta": 0.5,
          "opacidade": 0.6,
          "areaOpacidade": 0.85,
          "aroOpacidade": 1,
          "aroEspessura": 0.08,
          "aparecer": 0.4,
          "sumir": 0.1,
          "origem": "atleta",
          "afastamento": 1.45
        }
      }
    }
  },
  "aproximacao": {
    "perto": 0.25,
    "velocidade": 2.5,
    "min": 0.05,
    "max": 0.16
  },
  "caraOuCoroa": {
    "cpuSaque": 0.7
  },
  "rede": {
    "limiteBola": 0.1
  },
  "aposToque": {
    "opacidade": 0.85
  },
  "hitboxVisual": {
    "opacidade": 0.7,
    "telaEscura": 0.8
  },
  "pausaTecnica": {
    "trocaLado": 9,
    "ligado": true,
    "cenaVisivel": true,
    "distancia": 6.2,
    "frente": 6.6,
    "espaco": 1.2,
    "escalaCadeira": 1,
    "escalaGuardaSol": 1.12,
    "velocidade": 3.4,
    "guardaSol": [
      0,
      2
    ],
    "cadeira": [
      0,
      1
    ],
    "porArena": {
      "urca2": {}
    },
    "giroCadeira": 0,
    "inclinaCadeira": 0,
    "filtro": {
      "cor": "#fbf6e8",
      "opacidade": 0.3
    },
    "sentado": {
      "frente": 0.35,
      "profundidade": 0.27,
      "altura": 0
    },
    "copo": {
      "ligado": true,
      "tamanho": 1,
      "mate": "#b8742a",
      "suco": "#ff8a1a",
      "dx": 0,
      "dy": 0
    }
  },
  "publico": {
    "ligado": true,
    "celular": false,
    "andando": 3,
    "assistindo": 4,
    "vibrar": 2.5,
    "distancia": 7.6,
    "largura": 18,
    "velocidade": 1.2,
    "quadros": 12
  },
  "campeonato": {
    "nome": "Campeonato Rio Futevôlei",
    "grupos": {
      "pontos": 18,
      "trocaLado": 6
    },
    "quartas": {
      "pontos": 18,
      "trocaLado": 6
    },
    "semifinal": {
      "pontos": 18,
      "trocaLado": 6
    },
    "terceiro": {
      "pontos": 18,
      "trocaLado": 6
    },
    "final": {
      "sets": [
        18,
        18,
        15
      ],
      "trocaLado": [
        6,
        6,
        5
      ]
    },
    "temposTecnicos": 1,
    "pontosTabela": {
      "vitoria": 3,
      "derrota": 1
    },
    "premios": [
      300,
      150,
      80
    ],
    "arena": "copacabana",
    "clima": "aleatorio",
    "nivelVariacao": 2,
    "dificuldades": {
      "facil": [
        1,
        3,
        5
      ],
      "medio": [
        3,
        6,
        9
      ],
      "dificil": [
        4,
        8,
        12
      ]
    }
  },
  "tutorial": {
    "licoes": [
      {
        "id": "andar",
        "titulo": "Andar",
        "texto": "Use o [colorido=#ff3d6e,#3dd5ff]direcional[/colorido] para andar pela areia.",
        "repeticoes": 1
      },
      {
        "id": "rapida",
        "titulo": "Bola rápida",
        "texto": "Segure {A}. Quando a bola entrar na[colorido=#ff3d6e,#3dd5ff] hitbox[/colorido], o tempo para. Solte {A}: a bola sai forte e distante.",
        "repeticoes": 2
      },
      {
        "id": "precisa",
        "titulo": "Bola precisa",
        "texto": "Segure {B} e solte na pausa: a bola sai [b]alta[/b], [u]curta [/u]e [i]precisa[/i].",
        "repeticoes": 2
      },
      {
        "id": "mirar",
        "titulo": "Mirar",
        "texto": "Segure {A} ou {B}. Na pausa, [colorido=#ff3d6e,#3dd5ff]aponte [/colorido]o direcional para um lado e solte.",
        "repeticoes": 2
      },
      {
        "id": "parceiro",
        "titulo": "Passe para a parceira",
        "texto": "Receba com {B} e aponte a seta para a sua parceira. Ela levanta para você: no 3º toque, mande para o outro lado.",
        "repeticoes": 1
      },
      {
        "id": "cortada",
        "titulo": "Pulo e cortada",
        "texto": "{C} pula. No ar, segure {A}: a bola desce a com [cor=#ff2e43][b]força [/b][/cor]para onde a seta aponta.",
        "repeticoes": 2
      },
      {
        "id": "noAr",
        "titulo": "Passe no ar",
        "texto": "{C} pula. No ar, {B} aponte para a parceira. Hitbox grande e bola alta. ",
        "repeticoes": 1
      },
      {
        "id": "carrinho",
        "titulo": "Carrinho",
        "texto": "Bola longe? Aperte {D}: você se joga na areia e salva a bola.",
        "repeticoes": 1
      },
      {
        "id": "especial",
        "titulo": "Especial",
        "texto": "Sua barra está cheia! Toque {L} (ataque) ou {R} (defesa) para usar o especial.",
        "repeticoes": 1
      },
      {
        "id": "trocarEspecial",
        "titulo": "Trocar especiais",
        "texto": "Com a bola em jogo, {L2} troca o especial de [b]ataque[/b] e {R2} troca o de [b]defesa[/b]. Treine agora: troque um de cada.",
        "repeticoes": 2
      }
    ],
    "freio": 2.2,
    "fim": {
      "titulo": "Tutorial concluído!",
      "texto": "Em dupla, {sel} troca a formação. Agora é treinar e jogar!"
    }
  }
};
