// 5.0: todos os textos fixos do jogo (menus, partida, tutorial, campeonato, narração e falas do Modo História…),
// agrupados por tela, para editar sem mexer no código. Editado pelo editor de textos (docs/editor-textos.html),
// que regrava o arquivo a partir da linha do export: o que vem depois dela é JSON puro. Código: src/textos.js.
//   grupos → partes → itens: original = o texto que está no código (é por ele que o jogo acha o texto na tela;
//            não mude) · texto = o texto novo (sem "texto", vale o original) · quem = quem fala (falas da
//            história) · onde = outras telas em que o mesmo texto aparece (a edição vale para todas)
//   extras   textos que não estão no catálogo, acrescentados à mão no editor: { original, texto }
//   Formatação (por trecho): [b] negrito · [i] itálico · [u] sublinhado · [s] tachado · [sombra] (ou [sombra=#cor])
//            · [cor=#hex] · [fonte=Nome] · [colorido=#cor1,#cor2] (degradê das duas cores em movimento);
//            fecha com [/b], [/cor] etc. {1}, {2}… = valores que o jogo põe no texto (podem mudar de lugar).
//   estilos  sombra padrão (cor, x, y, desfoque em px) e velocidade do colorido (s por volta)
//   fontes   fontes oferecidas no editor
// Os textos das lições do Tutorial ficam em src/data/partida5.js (tutorial); o editor de textos também os edita.
export default {
  "estilos": {
    "sombra": {
      "cor": "#000000",
      "x": 2,
      "y": 2,
      "desfoque": 0
    },
    "colorido": {
      "velocidade": 2
    }
  },
  "fontes": [
    "Nunito",
    "Lilita One",
    "Caveat",
    "Patrick Hand",
    "Permanent Marker",
    "Georgia",
    "Courier New",
    "Arial Black"
  ],
  "extras": [],
  "grupos": [
    {
      "id": "menus",
      "nome": "Menus",
      "partes": [
        {
          "nome": "Menu inicial",
          "itens": [
            {
              "original": "Jogar"
            },
            {
              "original": "Exibição · Campeonato · História"
            },
            {
              "original": "Atletas"
            },
            {
              "original": "criar jogador · atletas da Colagem"
            },
            {
              "original": "Tutorial"
            },
            {
              "original": "Aprenda os comandos"
            },
            {
              "original": "Configurações",
              "onde": [
                "Pausa"
              ]
            },
            {
              "original": "Controles, câmera, estilo artístico e ajudas"
            },
            {
              "original": "FUTEVÔLEI"
            },
            {
              "original": "versão 5.0"
            }
          ]
        },
        {
          "nome": "Jogar",
          "itens": [
            {
              "original": "Modo Exibição",
              "onde": [
                "Modo Exibição · Mais opções"
              ]
            },
            {
              "original": "uma partida rápida"
            },
            {
              "original": "Modo Campeonato"
            },
            {
              "original": "regras oficiais e premiação"
            },
            {
              "original": "Modo História"
            },
            {
              "original": "a saga de Giulia para se tornar Rainha da Areia"
            },
            {
              "original": "JOGAR"
            }
          ]
        },
        {
          "nome": "Atletas",
          "itens": [
            {
              "original": "Criar Jogador"
            },
            {
              "original": "crie seu próprio atleta"
            },
            {
              "original": "Atletas da Colagem",
              "onde": [
                "Visual Colagem"
              ]
            },
            {
              "original": "{1} atletas e a personalidade de cada um",
              "onde": [
                "Visual Colagem"
              ]
            },
            {
              "original": "Mais atletas sugeridos",
              "onde": [
                "Visual Colagem"
              ]
            },
            {
              "original": "{1} ideias com a mesma identidade",
              "onde": [
                "Visual Colagem"
              ]
            },
            {
              "original": "ATLETAS",
              "onde": [
                "Mais atletas sugeridos",
                "Atletas da Colagem"
              ]
            }
          ]
        },
        {
          "nome": "Visual Colagem",
          "itens": [
            {
              "original": "Colagem",
              "onde": [
                "Configurações · Visual e câmera"
              ]
            },
            {
              "original": "Pincel",
              "onde": [
                "Configurações · Visual e câmera"
              ]
            },
            {
              "original": "Cartoon",
              "onde": [
                "Configurações · Visual e câmera"
              ]
            },
            {
              "original": "Estilo artístico",
              "onde": [
                "Configurações · Visual e câmera"
              ]
            },
            {
              "original": "o fundo do menu já mostra o estilo escolhido"
            },
            {
              "original": "Jogar Exibição na Colagem"
            },
            {
              "original": "liga o visual e abre o Modo Exibição"
            },
            {
              "original": "VISUAL"
            },
            {
              "original": "COLAGEM"
            },
            {
              "original": "Recortes de revista colados na areia: cartaz hippie dos anos 70, capa de CD de rock e humor de quadrinho"
            }
          ]
        },
        {
          "nome": "Atletas da Colagem",
          "itens": [
            {
              "original": "DA COLAGEM"
            }
          ]
        },
        {
          "nome": "Mais atletas sugeridos",
          "itens": [
            {
              "original": "ref.: {1}"
            },
            {
              "original": "MAIS"
            },
            {
              "original": "Sugestões com a mesma identidade gráfica · personalidade primeiro, o visual vem dela"
            }
          ]
        },
        {
          "nome": "Modo História (menu)",
          "itens": [
            {
              "original": "Novo jogo"
            },
            {
              "original": "começa na Urca, com Giulia e Zefa"
            },
            {
              "original": "jogos salvos"
            },
            {
              "original": "nenhum jogo salvo ainda"
            },
            {
              "original": "Continuar",
              "onde": [
                "Pausa",
                "Pausa da história"
              ]
            },
            {
              "original": "MODO HISTÓRIA"
            },
            {
              "original": "A saga de Giulia para se tornar Rainha da Areia"
            }
          ]
        },
        {
          "nome": "Modo História · Novo jogo",
          "itens": [
            {
              "original": "o jogador 1 é a Giulia e o jogador 2 controla a Zefa"
            },
            {
              "original": "você joga com a Giulia; a Zefa fica com a CPU"
            },
            {
              "original": "Jogadores",
              "onde": [
                "Modo Exibição"
              ],
              "texto": "[colorido=#ff3d6e,#3dd5ff]Jogadores[/colorido]"
            },
            {
              "original": "Dificuldade",
              "onde": [
                "Novo campeonato · Mais opções"
              ]
            },
            {
              "original": "já tem um jogo:"
            },
            {
              "original": "— será apagado"
            },
            {
              "original": "já tem um jogo: {1} — será apagado"
            },
            {
              "original": "Vaga do jogo salvo"
            },
            {
              "original": "Vaga"
            },
            {
              "original": "Vaga {1}",
              "onde": [
                "Modo História · Continuar",
                "Depositar no Modo História"
              ]
            },
            {
              "original": "Pronto!",
              "onde": [
                "Modo História · Troca de lado",
                "Modo História · Mochila na troca de lado",
                "Modo Exibição",
                "Pausa técnica · escolher consumível",
                "Multiplayer",
                "Grade de atletas",
                "Escolha do lado",
                "Criar Jogador",
                "Premiação"
              ]
            },
            {
              "original": "NOVO JOGO"
            }
          ]
        },
        {
          "nome": "Prévia dos especiais",
          "itens": [
            {
              "original": "Trajetória",
              "onde": [
                "Tela de especiais",
                "Troca de lado",
                "Pausa técnica"
              ]
            },
            {
              "original": "Onde cai",
              "onde": [
                "Tela de especiais",
                "Troca de lado",
                "Pausa técnica"
              ]
            }
          ]
        },
        {
          "nome": "Modo História · Mochila na troca de lado",
          "itens": [
            {
              "original": "· a Giulia pode comer ou beber algo da mochila"
            },
            {
              "original": "TROCA DE LADO",
              "onde": [
                "Troca de lado · especiais (Exibição e Campeonato)"
              ]
            },
            {
              "original": "Troque os especiais",
              "onde": [
                "Troca de lado · especiais (Exibição e Campeonato)"
              ]
            }
          ]
        },
        {
          "nome": "Troca de lado · especiais (Exibição e Campeonato)",
          "itens": [
            {
              "original": "parceiro da CPU"
            },
            {
              "original": "atleta {1} de {2}"
            },
            {
              "original": "· 50% ou 100% pela barra"
            }
          ]
        },
        {
          "nome": "Modo História · Continuar",
          "itens": [
            {
              "original": "CONTINUAR"
            },
            {
              "original": "Jogos salvos"
            }
          ]
        },
        {
          "nome": "Modo Exibição",
          "itens": [
            {
              "original": "· cada um escolhe o lado"
            },
            {
              "original": "contra a CPU"
            },
            {
              "original": "{1} · reconhecer mais jogadores"
            },
            {
              "original": "Pontos da partida",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "vence quem chegar lá com 2 de vantagem",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "Arena",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "Nível da CPU",
              "onde": [
                "Grade de atletas",
                "Novo campeonato · Mais opções"
              ]
            },
            {
              "original": "{1} · vale para todas as CPUs"
            },
            {
              "original": "Mais opções",
              "onde": [
                "Novo campeonato"
              ]
            },
            {
              "original": "clima, formato, controle, nível de cada CPU, sorteio e consumíveis"
            },
            {
              "original": "sorteado: {1}% de dia normal, até 2 climas",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "sem efeito de clima",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "Condições climáticas",
              "onde": [
                "Multiplayer · partida"
              ]
            },
            {
              "original": "Formato",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "atletas por time"
            },
            {
              "original": "a dupla inteira (troca de atleta sozinho) ou só o 1º atleta escolhido",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "o time inteiro (troca de atleta sozinho) ou só o 1º atleta escolhido",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "A dupla toda",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "O time todo",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "Só o meu atleta",
              "onde": [
                "Multiplayer"
              ]
            },
            {
              "original": "ajustado atleta por atleta na seleção"
            },
            {
              "original": "o mesmo para todas (tela anterior)"
            },
            {
              "original": "Nível de cada CPU",
              "onde": [
                "Grade de atletas"
              ]
            },
            {
              "original": "Igual para todos"
            },
            {
              "original": "Um por atleta"
            },
            {
              "original": "cara ou coroa: quem ganha escolhe o saque ou o lado"
            },
            {
              "original": "a cada {1} pontos somados, com a troca de lado"
            },
            {
              "original": "Pausa técnica"
            },
            {
              "original": "automático: sem a tela de cara ou coroa"
            },
            {
              "original": "Sorteio"
            },
            {
              "original": "Automático"
            },
            {
              "original": "Cara ou coroa"
            },
            {
              "original": "Consumíveis"
            },
            {
              "original": "{1} de {2} liberados nas pausas técnicas"
            },
            {
              "original": "MODO EXIBIÇÃO"
            },
            {
              "original": "Uma partida rápida · o resto fica em Mais opções"
            }
          ]
        },
        {
          "nome": "Modo Exibição · Mais opções",
          "itens": [
            {
              "original": "MAIS OPÇÕES",
              "onde": [
                "Novo campeonato · Mais opções"
              ]
            }
          ]
        },
        {
          "nome": "Consumíveis",
          "itens": [
            {
              "original": "Liberar todos"
            },
            {
              "original": "Nenhum"
            },
            {
              "original": "partida sem pausas"
            },
            {
              "original": "CONSUMÍVEIS"
            },
            {
              "original": "O que pode ser usado na pausa técnica de cada troca de lado"
            }
          ]
        },
        {
          "nome": "Pausa técnica · escolher consumível",
          "itens": [
            {
              "original": "{1}Nada"
            },
            {
              "original": "guarda para a próxima pausa"
            },
            {
              "original": "Avançar",
              "onde": [
                "Multiplayer",
                "Multiplayer · partida",
                "Escolha do lado",
                "Criar Jogador",
                "Cara ou coroa · resultado",
                "Intervalo entre sets",
                "Tabela e chaves",
                "Resultado da partida"
              ]
            },
            {
              "original": "TEMPO TÉCNICO"
            },
            {
              "original": "1 por dupla na partida"
            },
            {
              "original": "Troca de lado"
            },
            {
              "original": "· só"
            },
            {
              "original": "escolhe 1 consumível · atleta {1} de"
            }
          ]
        },
        {
          "nome": "Pausa técnica",
          "itens": [
            {
              "original": "PAUSA TÉCNICA",
              "onde": [
                "Pausa técnica · escolher consumível"
              ],
              "texto": "[colorido=#ff3d6e,#3dd5ff]PAUSA TÉCNICA[/colorido]"
            },
            {
              "original": "Escolha um consumível"
            }
          ]
        },
        {
          "nome": "Pausa técnica · para quem",
          "itens": [
            {
              "original": "PARA QUEM?"
            }
          ]
        },
        {
          "nome": "Criar Jogador (lista)",
          "itens": [
            {
              "original": "+ Novo jogador"
            },
            {
              "original": "de {1} vaga(s) livre(s)"
            },
            {
              "original": "CRIAR JOGADOR"
            },
            {
              "original": "Seus jogadores ficam em 6 vagas próprias, embaixo da grade de seleção"
            }
          ]
        },
        {
          "nome": "Multiplayer",
          "itens": [
            {
              "original": "2 contra 2",
              "onde": [
                "Grade de atletas"
              ]
            },
            {
              "original": "3 contra 3",
              "onde": [
                "Grade de atletas"
              ]
            },
            {
              "original": "1 contra 1",
              "onde": [
                "Grade de atletas"
              ]
            },
            {
              "original": "Jogar solo",
              "onde": [
                "Modo Tilt",
                "Grade de atletas"
              ]
            },
            {
              "original": "Um contra o outro",
              "onde": [
                "Dois jogadores",
                "Grade de atletas"
              ]
            },
            {
              "original": "Juntos no mesmo time",
              "onde": [
                "Dois jogadores",
                "Grade de atletas"
              ]
            },
            {
              "original": "cada jogador escolhe o lado na seleção (no máximo"
            },
            {
              "original": "por lado)"
            },
            {
              "original": "cada jogador escolhe o lado na seleção (no máximo {1} por lado)"
            },
            {
              "original": "; o 3º fica com a CPU"
            },
            {
              "original": "cada jogador controla o seu atleta{1}"
            },
            {
              "original": "EXIBIÇÃO ·"
            },
            {
              "original": "JOGAR SOLO"
            },
            {
              "original": "UM CONTRA O OUTRO"
            },
            {
              "original": "JUNTOS NO MESMO TIME"
            },
            {
              "original": "MULTIPLAYER"
            },
            {
              "original": "PARTIDA",
              "onde": [
                "Faixas e avisos da partida"
              ]
            }
          ]
        },
        {
          "nome": "Multiplayer · partida",
          "itens": [
            {
              "original": "A PARTIDA"
            },
            {
              "original": "Pontos, arena e clima"
            }
          ]
        },
        {
          "nome": "Modo Tilt",
          "itens": [
            {
              "original": "{1} bola rápida e longa · {2} bola alta e precisa · mira em 360°"
            },
            {
              "original": "Dois jogadores: um contra o outro"
            },
            {
              "original": "cada jogador no seu time",
              "onde": [
                "Dois jogadores"
              ]
            },
            {
              "original": "Dois jogadores: juntos no mesmo time"
            },
            {
              "original": "cada jogador controla um atleta, contra a CPU",
              "onde": [
                "Dois jogadores"
              ]
            },
            {
              "original": "MODO TILT"
            },
            {
              "original": "A bola na hitbox para o tempo: gire a seta e solte o botão para bater"
            }
          ]
        },
        {
          "nome": "Dois jogadores",
          "itens": [
            {
              "original": "DOIS JOGADORES"
            }
          ]
        },
        {
          "nome": "Configurações",
          "itens": [
            {
              "original": "o controle de cada jogador e a calibração"
            },
            {
              "original": "Visual e câmera"
            },
            {
              "original": "estilo artístico e movimento da câmera"
            },
            {
              "original": "Áudio"
            },
            {
              "original": "volume do ambiente, da música e dos efeitos"
            },
            {
              "original": "Ajudas"
            },
            {
              "original": "ajudas visuais, legenda, hitbox, sorteio automático e diagnóstico da CPU"
            },
            {
              "original": "CONFIGURAÇÕES"
            }
          ]
        },
        {
          "nome": "Configurações · Controles",
          "itens": [
            {
              "original": "quem joga com qual controle"
            },
            {
              "original": "Jogadores e controles"
            },
            {
              "original": "PlayStation",
              "onde": [
                "Configurações · Tipo de controle",
                "Tela Jogadores"
              ]
            },
            {
              "original": "Xbox",
              "onde": [
                "Configurações · Tipo de controle",
                "Tela Jogadores"
              ]
            },
            {
              "original": "Tipo de controle (botões)"
            },
            {
              "original": "Calibrar controle"
            },
            {
              "original": "aperte cada botão uma vez — funciona com qualquer marca"
            },
            {
              "original": "Nenhum controle conectado"
            },
            {
              "original": "perfil automático"
            },
            {
              "original": "não reconhecido — calibre"
            },
            {
              "original": "ataque"
            },
            {
              "original": "defesa"
            },
            {
              "original": "especial de defesa"
            },
            {
              "original": "especial de ataque"
            },
            {
              "original": "Teste: aperte um botão do controle"
            },
            {
              "original": "Teste:"
            },
            {
              "original": "CONTROLES"
            }
          ]
        },
        {
          "nome": "Configurações · Tipo de controle",
          "itens": [
            {
              "original": "Botões do controle"
            },
            {
              "original": "ícones e nomes dos botões no jogo"
            },
            {
              "original": "as teclas aparecem como no teclado"
            },
            {
              "original": "sem dispositivo · entre na tela Jogadores"
            },
            {
              "original": "Teclado",
              "onde": [
                "Tela Jogadores"
              ]
            },
            {
              "original": "TIPO DE CONTROLE"
            },
            {
              "original": "Botões no padrão Xbox ou PlayStation, para cada controle"
            }
          ]
        },
        {
          "nome": "Configurações · Visual e câmera",
          "itens": [
            {
              "original": "arte do jogo inteiro"
            },
            {
              "original": "Movimento da câmera"
            },
            {
              "original": "Seguindo a bola"
            },
            {
              "original": "Fixa"
            },
            {
              "original": "VISUAL E CÂMERA"
            }
          ]
        },
        {
          "nome": "Configurações · Ajudas",
          "itens": [
            {
              "original": "AJUDAS"
            }
          ]
        },
        {
          "nome": "Configurações · Áudio",
          "itens": [
            {
              "original": "ÁUDIO"
            },
            {
              "original": "Ambiente"
            },
            {
              "original": "som do clima, ambiente da praia e burburinho"
            },
            {
              "original": "Música"
            },
            {
              "original": "abertura, menus e músicas do jogo"
            },
            {
              "original": "Efeitos"
            },
            {
              "original": "golpes, rede, carrinho, apitos, menus e especiais"
            }
          ]
        },
        {
          "nome": "Pausa",
          "itens": [
            {
              "original": "Pular esta lição do tutorial"
            },
            {
              "original": "Comandos"
            },
            {
              "original": "botões e dicas"
            },
            {
              "original": "resta {1} · consumíveis"
            },
            {
              "original": "só com a bola parada"
            },
            {
              "original": "já usado nesta partida"
            },
            {
              "original": "Tempo técnico{1}"
            },
            {
              "original": "camp-wo:"
            },
            {
              "original": "Desistir da partida{1}"
            },
            {
              "original": "W.O.: derrota no placar máximo"
            },
            {
              "original": "Sair para o início",
              "onde": [
                "Pausa da história"
              ]
            },
            {
              "original": "a partida recomeça quando voltar"
            },
            {
              "original": "Desistir da partida"
            },
            {
              "original": "conta como derrota"
            },
            {
              "original": "PAUSA",
              "texto": "[colorido=#ff3d6e,#3dd5ff]PAUSA[/colorido]"
            }
          ]
        },
        {
          "nome": "Pausa · Comandos",
          "itens": [
            {
              "original": "Dicas"
            },
            {
              "original": "COMANDOS"
            }
          ]
        },
        {
          "nome": "Pausa · Dicas",
          "itens": [
            {
              "original": "DICAS",
              "texto": "[colorido=#ff3d6e,#3dd5ff]DICAS[/colorido]"
            }
          ]
        },
        {
          "nome": "Fim de jogo",
          "itens": [
            {
              "original": "Jogar de novo"
            },
            {
              "original": "Voltar ao início"
            },
            {
              "original": "FIM DE JOGO"
            }
          ]
        },
        {
          "nome": "Calibrar controle",
          "itens": [
            {
              "original": "botão de BAIXO"
            },
            {
              "original": "pulo / especial"
            },
            {
              "original": "botão da DIREITA"
            },
            {
              "original": "toque preciso"
            },
            {
              "original": "botão da ESQUERDA"
            },
            {
              "original": "toque forte"
            },
            {
              "original": "botão de CIMA"
            },
            {
              "original": "gatilho L1 / LB"
            },
            {
              "original": "especial de ataque (um toque)"
            },
            {
              "original": "gatilho R1 / RB"
            },
            {
              "original": "especial de defesa (um toque)"
            },
            {
              "original": "gatilho L2 / LT"
            },
            {
              "original": "troca o especial de ataque",
              "onde": [
                "Configurações · Controles"
              ]
            },
            {
              "original": "troca o especial de defesa",
              "onde": [
                "Configurações · Controles"
              ]
            },
            {
              "original": "gatilho R2 / RT"
            },
            {
              "original": "formação",
              "onde": [
                "Configurações · Controles"
              ]
            },
            {
              "original": "botão START / OPTIONS"
            },
            {
              "original": "Controle calibrado!"
            },
            {
              "original": "qualquer controle"
            },
            {
              "original": "PRONTO!"
            },
            {
              "original": "Aperte o"
            },
            {
              "original": "CALIBRAR"
            },
            {
              "original": "Usar mapa automático"
            },
            {
              "original": "Cancelar",
              "onde": [
                "Criar Jogador"
              ]
            },
            {
              "original": "Esc no teclado cancela"
            }
          ]
        },
        {
          "nome": "Outros",
          "itens": [
            {
              "original": "sem uso no jogo"
            }
          ]
        },
        {
          "nome": "Avisos dos menus",
          "itens": [
            {
              "original": "{1} já está na grade de seleção da Exibição"
            },
            {
              "original": "TEMPO TÉCNICO ·"
            },
            {
              "original": "PAUSA TÉCNICA ·",
              "onde": [
                "Faixas e avisos da partida"
              ]
            },
            {
              "original": "ninguém consumiu nada"
            },
            {
              "original": "Falta o 2º jogador: reconheça o controle dele"
            },
            {
              "original": "Controle voltou ao mapa automático"
            }
          ]
        },
        {
          "nome": "Opções (ligado / desligado)",
          "itens": [
            {
              "original": "Ligado"
            },
            {
              "original": "Desligado"
            },
            {
              "original": "Mostrar"
            },
            {
              "original": "Ocultar"
            }
          ]
        },
        {
          "nome": "Barra de comandos dos menus",
          "itens": [
            {
              "original": "Enter",
              "onde": [
                "Grade de atletas",
                "Tela Jogadores",
                "Criar Jogador"
              ]
            },
            {
              "original": "✔ salvo"
            },
            {
              "original": "acessa"
            },
            {
              "original": "↑↓ escolhe · ◀▶ muda ·"
            },
            {
              "original": "/ Esc Voltar"
            },
            {
              "original": "↑↓←→ escolhe ·"
            }
          ]
        },
        {
          "nome": "Descrições das opções (popup à esquerda)",
          "itens": [
            {
              "original": "Escolha o modo: uma partida rápida (Exibição), um torneio com premiação (Campeonato) ou a saga da Giulia (História)."
            },
            {
              "original": "Uma partida rápida de duplas, contra a CPU ou entre amigos."
            },
            {
              "original": "Crie o seu próprio atleta ou conheça os atletas da Colagem."
            },
            {
              "original": "Aulas com o Treinador Moacir: golpes, pulo, carrinho e especiais, passo a passo."
            },
            {
              "original": "Controles de cada jogador, visual, câmera e ajudas da partida."
            },
            {
              "original": "Uma partida rápida contra a CPU ou entre amigos, com pontos, arena e clima à sua escolha."
            },
            {
              "original": "Mata-mata de 8 duplas com as regras oficiais do futevôlei e premiação no fim."
            },
            {
              "original": "A Giulia percorre os bairros do Rio, treina, compra itens e enfrenta desafios até virar Rainha da Areia."
            },
            {
              "original": "Monte um atleta com nome, visual e atributos. Ele aparece na grade de seleção."
            },
            {
              "original": "Conheça cada atleta da Colagem: altura, estilo e personalidade."
            },
            {
              "original": "Ideias de novos atletas com a mesma identidade visual."
            },
            {
              "original": "Liga o visual Colagem e abre direto o Modo Exibição."
            },
            {
              "original": "Muda a arte do jogo inteiro. O fundo do menu já mostra o estilo escolhido."
            },
            {
              "original": "Começa uma história nova numa vaga de jogo salvo."
            },
            {
              "original": "Continua uma história salva de onde você parou."
            },
            {
              "original": "1 jogador: você é a Giulia e a Zefa fica com a CPU. 2 jogadores: o 2º controla a Zefa."
            },
            {
              "original": "Deixa os adversários e os desafios da história mais fáceis ou mais difíceis."
            },
            {
              "original": "Onde o jogo fica salvo. Se a vaga já tiver um jogo, ele será apagado."
            },
            {
              "original": "Começa a história com estas escolhas."
            },
            {
              "original": "Carrega este jogo salvo."
            },
            {
              "original": "Quantos pontos para vencer. É preciso abrir 2 pontos de vantagem."
            },
            {
              "original": "O CT onde a partida acontece. Cada bairro tem a sua paisagem."
            },
            {
              "original": "Quanto maior o nível, mais rápida e certeira é a CPU. Vale para todas as CPUs da partida."
            },
            {
              "original": "Clima, formato dos times, controle, nível de cada CPU, sorteio e consumíveis."
            },
            {
              "original": "Vai para a escolha dos atletas."
            },
            {
              "original": "Cada clima muda a bola e os atletas. Aleatório sorteia o clima a cada partida."
            },
            {
              "original": "Quantos atletas em cada time: 1 contra 1, duplas ou trincas."
            },
            {
              "original": "A dupla toda: você controla o atleta mais perto da bola. Só o meu atleta: o parceiro fica com a CPU."
            },
            {
              "original": "Igual para todos: um nível só para as CPUs. Um por atleta: você ajusta cada CPU na seleção."
            },
            {
              "original": "Automático sorteia quem saca. Cara ou coroa: quem ganha escolhe o saque ou o lado."
            },
            {
              "original": "De quantos em quantos pontos, somando as duas duplas, vem a pausa técnica com a troca de lado."
            },
            {
              "original": "Escolha quais consumíveis podem ser usados na pausa técnica."
            },
            {
              "original": "Liga ou desliga este consumível nas pausas técnicas."
            },
            {
              "original": "Libera todos os consumíveis."
            },
            {
              "original": "Partida sem pausas técnicas: nenhum consumível liberado."
            },
            {
              "original": "Segue para pontos, arena e clima."
            },
            {
              "original": "Segue para os consumíveis."
            },
            {
              "original": "Este atleta consome o item agora, na pausa técnica."
            },
            {
              "original": "Não consome nada agora e guarda para a próxima pausa."
            },
            {
              "original": "Confirma a escolha deste atleta e segue."
            },
            {
              "original": "Confirma os especiais deste atleta e segue."
            },
            {
              "original": "Usa este consumível."
            },
            {
              "original": "O atleta que vai consumir o item."
            },
            {
              "original": "Edita este jogador criado."
            },
            {
              "original": "O controle de cada jogador, o tipo de botões e a calibração."
            },
            {
              "original": "Estilo artístico, ângulo e movimento da câmera."
            },
            {
              "original": "Volume do ambiente, da música e dos efeitos."
            },
            {
              "original": "Som do clima, ambiente da praia e burburinho do público."
            },
            {
              "original": "Música de abertura, dos menus e as outras músicas do jogo."
            },
            {
              "original": "Sons da partida e dos menus: golpes, rede, carrinho, apitos, ponto e especiais."
            },
            {
              "original": "Ajudas visuais, legenda dos golpes, hitbox, sorteio automático e diagnóstico da CPU."
            },
            {
              "original": "Abre a tela Jogadores: cada jogador (J1 a J4) entra com o seu controle ou com o teclado."
            },
            {
              "original": "Mostra os botões no padrão Xbox ou PlayStation, para cada controle."
            },
            {
              "original": "Para controles de outras marcas: aperte cada botão quando pedir e o jogo aprende o mapa."
            },
            {
              "original": "Muda os ícones e os nomes dos botões mostrados no jogo para este jogador."
            },
            {
              "original": "Mostra no desenho do controle os botões do modo escolhido."
            },
            {
              "original": "Muda a arte do jogo inteiro: Pincel, Cartoon ou Colagem."
            },
            {
              "original": "Seguindo a bola: a câmera acompanha o lance. Fixa: a quadra inteira, parada."
            },
            {
              "original": "Mostra o arco da trajetória e o alvo no chão. Também liga e desliga durante a partida."
            },
            {
              "original": "Mostra os golpes possíveis no toque atual."
            },
            {
              "original": "Mostra a área de contato do golpe: pé, tronco e cabeça."
            },
            {
              "original": "Pula a tela de cara ou coroa: quem saca é sorteado."
            },
            {
              "original": "Mostra o que cada CPU está fazendo e os quadros por segundo. Para testes."
            },
            {
              "original": "Volta para a partida."
            },
            {
              "original": "Pula a lição atual do tutorial."
            },
            {
              "original": "Os botões e as dicas da partida."
            },
            {
              "original": "Dicas para jogar melhor."
            },
            {
              "original": "Controles, visual, câmera e ajudas, sem sair da partida."
            },
            {
              "original": "Sai da partida e volta ao menu inicial."
            },
            {
              "original": "Usa o tempo técnico da dupla: cada atleta escolhe um consumível."
            },
            {
              "original": "Desiste da partida: conta como derrota no placar máximo."
            },
            {
              "original": "Sai para o início. A partida recomeça quando você voltar."
            },
            {
              "original": "Joga de novo com os mesmos atletas e regras."
            },
            {
              "original": "Volta ao menu inicial."
            },
            {
              "original": "Continua o campeonato salvo de onde parou."
            },
            {
              "original": "Mostra o pódio do último campeonato."
            },
            {
              "original": "Escolha a dificuldade, os pontos e a sua dupla para um campeonato novo."
            },
            {
              "original": "Os seus troféus e o dinheiro da carteira."
            },
            {
              "original": "Como funciona o campeonato oficial."
            },
            {
              "original": "Dificuldade das duplas da CPU, nível, pontos do set e duplas dos jogadores."
            },
            {
              "original": "Vai para a escolha dos atletas da sua dupla."
            },
            {
              "original": "Jogadores na mesma dupla jogam juntos."
            },
            {
              "original": "Quanto mais difícil, mais fortes as duplas da CPU."
            },
            {
              "original": "Escada: a CPU fica mais forte a cada chave. Aleatório: o nível de cada dupla é sorteado."
            },
            {
              "original": "Pontos de cada set. 18 é o oficial; a final e as trocas de lado acompanham."
            },
            {
              "original": "Abandona o campeonato atual e começa outro."
            },
            {
              "original": "Joga a sua próxima partida."
            },
            {
              "original": "Assista às partidas só da CPU desta chave."
            },
            {
              "original": "Avança a chave. As partidas não assistidas são simuladas."
            },
            {
              "original": "Sai do campeonato. Ele fica salvo."
            },
            {
              "original": "Leva o dinheiro da carteira para um jogo salvo do Modo História."
            },
            {
              "original": "Deposita o dinheiro neste jogo salvo."
            },
            {
              "original": "Assiste a esta partida. Start resume o resto pelo placar."
            },
            {
              "original": "Começa sacando. A outra dupla escolhe o lado."
            },
            {
              "original": "Escolhe o lado. A outra dupla escolhe sacar ou receber."
            },
            {
              "original": "Volta para a tela anterior."
            },
            {
              "original": "Segue para o próximo passo."
            },
            {
              "original": "Confirma as escolhas e segue."
            }
          ]
        }
      ]
    },
    {
      "id": "jogadores",
      "nome": "Jogadores (entrar no jogo)",
      "partes": [
        {
          "nome": "Tela Jogadores",
          "itens": [
            {
              "original": "Controle Xbox"
            },
            {
              "original": "Controle PlayStation"
            },
            {
              "original": "Já tem {1} jogadores."
            },
            {
              "original": "J{1} entrou"
            },
            {
              "original": "J{1} saiu"
            },
            {
              "original": "Agora é J{1}"
            },
            {
              "original": "Pelo menos um jogador precisa entrar."
            },
            {
              "original": "J{1}: botões {2}"
            },
            {
              "original": "Aperte"
            },
            {
              "original": "no controle"
            },
            {
              "original": "Espaço"
            },
            {
              "original": "no teclado"
            },
            {
              "original": "metade direita (setas)"
            },
            {
              "original": "metade esquerda (WASD)"
            },
            {
              "original": "⌨️ Teclado"
            },
            {
              "original": "Botões:"
            },
            {
              "original": "Sair",
              "onde": [
                "Tabela e chaves",
                "Ponto de ônibus",
                "Casa da Giulia",
                "CT",
                "Lojas",
                "Moda",
                "Academia",
                "Spa",
                "Lotérica"
              ]
            },
            {
              "original": "número",
              "texto": ""
            },
            {
              "original": "Fora do jogo:"
            },
            {
              "original": "Todos os dispositivos encontrados já entraram."
            },
            {
              "original": "Teclado entra"
            },
            {
              "original": "Pronto"
            },
            {
              "original": "JOGADORES"
            },
            {
              "original": "Cada um entra com o seu controle ou com o teclado. Quem não entrar não joga."
            },
            {
              "original": "entra · ◀ ▶ troca o número ·"
            },
            {
              "original": "troca os botões ·"
            },
            {
              "original": "sai ·"
            },
            {
              "original": "começa"
            },
            {
              "original": "entra ·"
            },
            {
              "original": "troca o número ·"
            }
          ]
        }
      ]
    },
    {
      "id": "selecao",
      "nome": "Seleção de atletas",
      "partes": [
        {
          "nome": "Grade de atletas",
          "itens": [
            {
              "original": "Multiplayer"
            },
            {
              "original": "Campeonato"
            },
            {
              "original": "ESCOLHA SEU ATLETA"
            },
            {
              "original": "ESCOLHA SUA DUPLA"
            },
            {
              "original": "ESCOLHA SUA TRINCA"
            },
            {
              "original": "✔ vai trocar os especiais"
            },
            {
              "original": "trocar especiais"
            },
            {
              "original": "vaga livre"
            },
            {
              "original": "CHEFE"
            },
            {
              "original": "Todas as CPUs no nível {1} ({2}). Um nível por atleta: Exibição → Mais opções."
            },
            {
              "original": "Depois de escolher os atletas, ajuste o nível de cada atleta da CPU no cartão dele (1 = Turista … 12 = Lenda)."
            },
            {
              "original": "Começar a partida"
            },
            {
              "original": "Seus jogadores · crie em Criar Jogador"
            },
            {
              "original": "escolhe ·"
            },
            {
              "original": "o 1º escolhido é o seu; os outros ficam com a CPU"
            },
            {
              "original": "↑↓ escolhe a CPU · ◀"
            },
            {
              "original": "nível − · ▶"
            },
            {
              "original": "nível + · {1} começa ·"
            }
          ]
        },
        {
          "nome": "Escolha do lado",
          "itens": [
            {
              "original": "No máximo {1} por lado"
            },
            {
              "original": "{1} ◀ ▶ lado ·"
            },
            {
              "original": "pronto · {1} começar ·"
            },
            {
              "original": "ESCOLHAM O LADO"
            },
            {
              "original": "{1} · no máximo {2} por lado · vaga sem jogador fica com a CPU"
            },
            {
              "original": "Time da esquerda"
            },
            {
              "original": "Time da direita"
            },
            {
              "original": "Não quero jogar agora"
            },
            {
              "original": "Pelo menos um jogador precisa escolher um lado"
            },
            {
              "original": "Começar",
              "onde": [
                "Tela Jogadores",
                "Novo campeonato"
              ]
            },
            {
              "original": "Pronto! Esperando…"
            },
            {
              "original": "{1} Voltar"
            }
          ]
        },
        {
          "nome": "Especiais e níveis",
          "itens": [
            {
              "original": "Ataque",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Defesa",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Nível"
            },
            {
              "original": "Especial trocado"
            },
            {
              "original": "↑↓ escolhe a linha · ◀▶ troca ·"
            },
            {
              "original": "Avançar / Pronto! ·"
            },
            {
              "original": "Especial: {1}",
              "onde": [
                "Criar Jogador"
              ]
            },
            {
              "original": "ESPECIAIS E NÍVEIS"
            },
            {
              "original": "Especial de {1}"
            },
            {
              "original": "{1} · 50% ou 100% pela barra · {2} troca no jogo"
            },
            {
              "original": "{1} · gasta {2}%"
            },
            {
              "original": "Adversários da CPU · nível"
            },
            {
              "original": "(CPU do seu time)"
            },
            {
              "original": "Nível da CPU: de 1 (Turista) a 12 (Lenda)."
            },
            {
              "original": "Segure {1}: Pronto!"
            },
            {
              "original": "J{1} · {2} de {3}"
            },
            {
              "original": "Força"
            },
            {
              "original": "Hitbox"
            },
            {
              "original": "J{1} · CPU"
            }
          ]
        }
      ]
    },
    {
      "id": "criar",
      "nome": "Criar Jogador",
      "partes": [
        {
          "nome": "Criar Jogador",
          "itens": [
            {
              "original": "Aparência"
            },
            {
              "original": "Roupa e acessórios"
            },
            {
              "original": "Jogo"
            },
            {
              "original": "Parado"
            },
            {
              "original": "Correndo"
            },
            {
              "original": "Chute"
            },
            {
              "original": "Especial"
            },
            {
              "original": "Excluir atleta"
            },
            {
              "original": "Nome"
            },
            {
              "original": "Pele"
            },
            {
              "original": "Cabelo"
            },
            {
              "original": "Cor do cabelo"
            },
            {
              "original": "Rosto"
            },
            {
              "original": "Chapéu"
            },
            {
              "original": "Blusa"
            },
            {
              "original": "Cor da blusa"
            },
            {
              "original": "Bermuda"
            },
            {
              "original": "Cor da bermuda"
            },
            {
              "original": "Pulso"
            },
            {
              "original": "Cor do chapéu / pulso"
            },
            {
              "original": "Altura"
            },
            {
              "original": "Sem pontos sobrando: tire de outro atributo."
            },
            {
              "original": "Dê um nome ao atleta."
            },
            {
              "original": "Distribua todos os {1} pontos (faltam {2})."
            },
            {
              "original": "Limite de 6 atletas criados."
            },
            {
              "original": "EDITAR ATLETA"
            },
            {
              "original": "CRIAR ATLETA"
            },
            {
              "original": "↑↓ escolhe · ◀▶ muda · A acessa · Start ou Enter Avançar · B ou Esc Voltar"
            },
            {
              "original": "Sortear"
            },
            {
              "original": "Pontos sobrando:"
            },
            {
              "original": "Etapa {1} de {2} ·"
            }
          ]
        }
      ]
    },
    {
      "id": "partida",
      "nome": "Partida (tela de jogo)",
      "partes": [
        {
          "nome": "Comandos (pausa)",
          "itens": [
            {
              "original": "START"
            },
            {
              "original": "Mover"
            },
            {
              "original": "Ataque (segure)"
            },
            {
              "original": "Defesa (segure)"
            },
            {
              "original": "Pulo"
            },
            {
              "original": "Especial de ataque"
            },
            {
              "original": "Especial de defesa"
            },
            {
              "original": "Trocar ataque"
            },
            {
              "original": "Trocar defesa"
            },
            {
              "original": "Formação"
            },
            {
              "original": "Ajudas visuais"
            },
            {
              "original": "Ataque 50%"
            },
            {
              "original": "Ataque 100%"
            },
            {
              "original": "Defesa 50%"
            },
            {
              "original": "Defesa 100%"
            },
            {
              "original": "Pausa",
              "onde": [
                "Pausa da história"
              ],
              "texto": "[colorido=#ff3d6e,#3dd5ff]Pausa[/colorido]"
            },
            {
              "original": "Segure"
            },
            {
              "original": "(ataque) ou"
            },
            {
              "original": "(defesa): a hitbox em 3 partes aparece. A parte em que a bola entra escolhe o golpe (pé, peito/ombro, cabeça); o tempo para, o direcional aponta e"
            },
            {
              "original": "bate."
            },
            {
              "original": "Especiais com um toque:"
            },
            {
              "original": "ataque e"
            },
            {
              "original": "defesa (com 50% da barra sai o de 50%; com ela cheia, o de 100%). Segurando você mira; soltando, sai na direção automática."
            },
            {
              "original": "pula ("
            },
            {
              "original": "= golpe no ar)."
            },
            {
              "original": "dá um"
            },
            {
              "original": "troca a formação da dupla."
            },
            {
              "original": "trocam o especial de ataque / defesa."
            }
          ]
        },
        {
          "nome": "Legenda dos golpes",
          "itens": [
            {
              "original": "Peito"
            },
            {
              "original": "Pé"
            },
            {
              "original": "Cabeça"
            },
            {
              "original": "Shark (bloqueio)"
            },
            {
              "original": "Carrinho",
              "onde": [
                "Comandos (pausa)"
              ]
            },
            {
              "original": "Ombro"
            },
            {
              "original": "Na fita"
            },
            {
              "original": "Ataque de segunda"
            },
            {
              "original": "Levantada de cabeça"
            },
            {
              "original": "Chute colocado"
            },
            {
              "original": "Pingo"
            },
            {
              "original": "Cabeçada",
              "onde": [
                "Criar Jogador"
              ]
            },
            {
              "original": "Shark Attack"
            },
            {
              "original": "{1} ataque · {2} defesa{3}"
            },
            {
              "original": "{1}{2} ataque · {3}{4} defesa"
            },
            {
              "original": "{1}º toque · segure"
            },
            {
              "original": "{1} bola rápida"
            },
            {
              "original": "{1} bola precisa"
            },
            {
              "original": "Saque"
            },
            {
              "original": "{1}º toque"
            }
          ]
        },
        {
          "nome": "Câmera lenta",
          "itens": [
            {
              "original": "mais lenta"
            },
            {
              "original": "CÂMERA LENTA {1}% ·"
            }
          ]
        },
        {
          "nome": "Especiais na pausa",
          "itens": [
            {
              "original": "Giulia",
              "onde": [
                "Outros",
                "Durante o jogo (transições e partidas)",
                "Especiais",
                "Condições da Giulia"
              ]
            },
            {
              "original": "Zefa",
              "onde": [
                "Outros",
                "Especiais"
              ]
            },
            {
              "original": "{1} · gasta {2}% da barra"
            }
          ]
        },
        {
          "nome": "Condições na partida",
          "itens": [
            {
              "original": "sol −{1} Pique"
            },
            {
              "original": "protetor solar"
            }
          ]
        },
        {
          "nome": "Pausa técnica",
          "itens": [
            {
              "original": "PAUSA TÉCNICA · {1}: {2} · {3}"
            }
          ]
        },
        {
          "nome": "Fim de jogo",
          "itens": [
            {
              "original": "VENCEU!"
            },
            {
              "original": "VITÓRIA!",
              "onde": [
                "Resultado da partida"
              ]
            },
            {
              "original": "DERROTA...",
              "onde": [
                "Resultado da partida"
              ]
            },
            {
              "original": "sets {1} × {2} ("
            }
          ]
        },
        {
          "nome": "Avisos dos lances",
          "itens": [
            {
              "original": "ESPECIAL ·"
            },
            {
              "original": "· o direcional aponta a seta · solte"
            },
            {
              "original": "para bater"
            },
            {
              "original": "TROCA DE LADO!"
            },
            {
              "original": "SÓ UM ESPECIAL DE {1}"
            },
            {
              "original": "NENHUM ESPECIAL DE {1}"
            },
            {
              "original": "· BANANA SHOT!"
            },
            {
              "original": "{1} · BANANA SHOT!"
            },
            {
              "original": "4 TOQUES!"
            },
            {
              "original": "BARRA"
            },
            {
              "original": "% · PRECISA {1}%"
            },
            {
              "original": "SEM ESPECIAL"
            },
            {
              "original": "BANANA SHOT!"
            },
            {
              "original": "NO TEMPO!"
            },
            {
              "original": "LEVANTADA PERFEITA!"
            },
            {
              "original": "{1} (CPU): {2}"
            },
            {
              "original": "NA REDE!"
            },
            {
              "original": "PONTO!"
            },
            {
              "original": "FORA!"
            }
          ]
        },
        {
          "nome": "Formação e saque",
          "itens": [
            {
              "original": "· segure"
            },
            {
              "original": "(forte) ou"
            },
            {
              "original": "(viagem) e solte para sacar"
            },
            {
              "original": "formação:"
            },
            {
              "original": "· {1} na frente"
            },
            {
              "original": "formação: {1} na rede ·"
            },
            {
              "original": "no fundo"
            }
          ]
        },
        {
          "nome": "Placar",
          "itens": [
            {
              "original": "SET {1} · {2}×{3}"
            }
          ]
        },
        {
          "nome": "Faixas e avisos da partida",
          "itens": [
            {
              "original": "Golpes atualizados pelo editor"
            },
            {
              "original": "{1} começa sacando"
            },
            {
              "original": "{1}º SET · ATÉ {2} PONTOS · {3} saca"
            },
            {
              "original": "controle Xbox"
            },
            {
              "original": "controle PlayStation"
            },
            {
              "original": "ninguém"
            },
            {
              "original": "· CLIMA:"
            },
            {
              "original": "ATÉ {1} PONTOS{2} · segure {3} ataque ou {4} defesa: a parte da hitbox (pé, tronco, cabeça) escolhe o golpe · a bola na hitbox para o tempo · o direcional aponta · solte para bater · {5} pulo · {6} carrinho · especiais: {7} ataque / {8} defesa (50% ou 100% pela barra) · {9} / {10} trocam o especial · {11} formação"
            },
            {
              "original": "Dupla {1} de {2} ·"
            },
            {
              "original": "Campeonato · {1}"
            },
            {
              "original": "MELHOR DE 3 SETS"
            },
            {
              "original": "SET ÚNICO DE"
            },
            {
              "original": "SET ÚNICO DE {1}"
            },
            {
              "original": "ASSISTINDO · {1} · {2} ·"
            },
            {
              "original": "resume a partida"
            },
            {
              "original": "· RODADA"
            },
            {
              "original": "· RODADA {1}"
            },
            {
              "original": "MELHOR DE 3 SETS ("
            },
            {
              "original": "R$ {1} depositados na vaga {2} do Modo História"
            },
            {
              "original": "{1} · ATÉ {2} PONTOS{3}"
            },
            {
              "original": "Giulia: {1}",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Controle não reconhecido: calibre em Configurações → Calibrar controle"
            },
            {
              "original": "Ajudas visuais: {1}"
            },
            {
              "original": "TEMPO TÉCNICO · {1}"
            }
          ]
        },
        {
          "nome": "Diagnóstico da CPU",
          "itens": [
            {
              "original": "· PAUSA PARA MIRAR"
            },
            {
              "original": "{1} quadros/s · partida {2} s · {3}{4}"
            },
            {
              "original": "reagindo {1} s"
            },
            {
              "original": "· botão"
            },
            {
              "original": "· botão {1}"
            },
            {
              "original": "indo na bola · {1}{2}{3}"
            },
            {
              "original": "posição"
            },
            {
              "original": "vel {1} m/s"
            }
          ]
        }
      ]
    },
    {
      "id": "tutorial",
      "nome": "Tutorial",
      "partes": [
        {
          "nome": "Cartões e avisos do tutorial",
          "itens": [
            {
              "original": "Tutorial concluído!"
            },
            {
              "original": "Treinador Moacir"
            },
            {
              "original": "Fim do tutorial"
            },
            {
              "original": "para sair"
            },
            {
              "original": "Lição {1} de {2}"
            },
            {
              "original": "Leu?"
            },
            {
              "original": "para começar"
            },
            {
              "original": "a próxima lição"
            },
            {
              "original": "Muito bem!"
            },
            {
              "original": "Lição concluída:"
            },
            {
              "original": "ISSO!"
            }
          ]
        }
      ]
    },
    {
      "id": "campeonato",
      "nome": "Modo Campeonato",
      "partes": [
        {
          "nome": "Fases e nomes",
          "itens": [
            {
              "original": "Fase de grupos"
            },
            {
              "original": "Quartas de final"
            },
            {
              "original": "Semifinal"
            },
            {
              "original": "Disputa de 3º lugar"
            },
            {
              "original": "Final",
              "onde": [
                "Tabela e chaves",
                "CT da Urca (chaves)"
              ]
            },
            {
              "original": "Fácil",
              "onde": [
                "Jogos salvos",
                "Dificuldades"
              ]
            },
            {
              "original": "Médio",
              "onde": [
                "Jogos salvos",
                "Dificuldades"
              ]
            },
            {
              "original": "Difícil",
              "onde": [
                "Jogos salvos",
                "Dificuldades"
              ]
            },
            {
              "original": "Aleatório",
              "onde": [
                "Clima"
              ]
            },
            {
              "original": "Escada"
            },
            {
              "original": "Campeonato Rio Futevôlei"
            },
            {
              "original": "{1}º lugar"
            }
          ]
        },
        {
          "nome": "Tabela e chaves",
          "itens": [
            {
              "original": "3º lugar"
            },
            {
              "original": "Grupo {1}"
            },
            {
              "original": "Dupla"
            },
            {
              "original": "Sets"
            },
            {
              "original": "Pts"
            },
            {
              "original": "Sua partida"
            },
            {
              "original": "Próxima"
            },
            {
              "original": "· rodada"
            },
            {
              "original": "· rodada {1}"
            },
            {
              "original": "melhor de 3 sets ("
            },
            {
              "original": "set único de"
            },
            {
              "original": "set único de {1}"
            },
            {
              "original": "duplas dos jogadores:"
            },
            {
              "original": "sua dupla: {1} {2}"
            },
            {
              "original": "Fim"
            },
            {
              "original": "nível"
            },
            {
              "original": "nível {1}"
            },
            {
              "original": "o campeonato fica salvo"
            },
            {
              "original": "Assistir"
            },
            {
              "original": "{1} {2} só da CPU"
            },
            {
              "original": "Jogar!"
            },
            {
              "original": "simula as não assistidas"
            },
            {
              "original": "Premiação"
            }
          ]
        },
        {
          "nome": "Cara ou coroa",
          "itens": [
            {
              "original": "o lado esquerdo"
            },
            {
              "original": "o lado direito"
            },
            {
              "original": "ficou com {1}"
            },
            {
              "original": "o saque",
              "onde": [
                "Cara ou coroa · resultado"
              ]
            },
            {
              "original": "o lado",
              "onde": [
                "Cara ou coroa · resultado"
              ]
            },
            {
              "original": "Você"
            },
            {
              "original": "Sorteio do set decisivo ·"
            },
            {
              "original": "CARA OU COROA"
            },
            {
              "original": "{1}Quem ganhar escolhe o saque ou o lado ·"
            },
            {
              "original": ", cara ou coroa?"
            },
            {
              "original": "Cara"
            },
            {
              "original": "Coroa"
            }
          ]
        },
        {
          "nome": "Cara ou coroa · resultado",
          "itens": [
            {
              "original": "CARA"
            },
            {
              "original": "COROA"
            },
            {
              "original": "ganhou! O saque ou o lado?"
            },
            {
              "original": "ganhou e escolheu"
            },
            {
              "original": "O saque"
            },
            {
              "original": "começa sacando; a outra dupla escolhe o lado"
            },
            {
              "original": "O lado"
            },
            {
              "original": "escolhe o lado; a outra dupla escolhe sacar ou receber"
            }
          ]
        },
        {
          "nome": "Cara ou coroa · escolher o lado",
          "itens": [
            {
              "original": "ESCOLHA O LADO"
            },
            {
              "original": "({1}): de que lado da quadra vocês começam?"
            },
            {
              "original": "Lado esquerdo"
            },
            {
              "original": "da tela"
            },
            {
              "original": "Lado direito"
            }
          ]
        },
        {
          "nome": "Cara ou coroa · sacar ou receber",
          "itens": [
            {
              "original": "SACAR OU RECEBER"
            },
            {
              "original": "({1}): sacar ou receber?"
            },
            {
              "original": "Sacar",
              "onde": [
                "Set decisivo · escolha"
              ]
            },
            {
              "original": "começa com a bola",
              "onde": [
                "Set decisivo · escolha"
              ]
            },
            {
              "original": "Receber",
              "onde": [
                "Set decisivo · escolha"
              ]
            },
            {
              "original": "a outra dupla saca",
              "onde": [
                "Set decisivo · escolha"
              ]
            }
          ]
        },
        {
          "nome": "Cara ou coroa · tudo certo",
          "itens": [
            {
              "original": "TUDO CERTO!"
            },
            {
              "original": "começa sacando."
            },
            {
              "original": "Começar!",
              "onde": [
                "Set decisivo · escolha"
              ]
            }
          ]
        },
        {
          "nome": "Set decisivo · escolha",
          "itens": [
            {
              "original": ": sacar ou receber?"
            },
            {
              "original": "SET {1} · ESCOLHA"
            },
            {
              "original": "perdeu o sorteio do 1º set e agora escolhe"
            }
          ]
        },
        {
          "nome": "Intervalo entre sets",
          "itens": [
            {
              "original": "FIM DO {1}º SET"
            },
            {
              "original": "Sets:"
            },
            {
              "original": "· intervalo de 3 minutos · o próximo set vai até {1} pontos"
            }
          ]
        },
        {
          "nome": "Menu do Campeonato",
          "itens": [
            {
              "original": "MODO CAMPEONATO"
            },
            {
              "original": "Regras oficiais do futevôlei · mata-mata de 8 duplas · premiação no fim · carteira {1}"
            },
            {
              "original": "Continuar campeonato"
            },
            {
              "original": "Ver a premiação"
            },
            {
              "original": "último campeonato"
            },
            {
              "original": "Novo campeonato"
            },
            {
              "original": "escolha a dupla e a dificuldade"
            },
            {
              "original": "Sala de troféus",
              "onde": [
                "Premiação"
              ]
            },
            {
              "original": "Regras oficiais"
            },
            {
              "original": "como funciona"
            }
          ]
        },
        {
          "nome": "Novo campeonato",
          "itens": [
            {
              "original": "Escada: nível"
            },
            {
              "original": "nas chaves 1, 2 e 3"
            },
            {
              "original": "Aleatório: cada CPU sorteia de {1} a {2}"
            },
            {
              "original": "na dupla {1}"
            },
            {
              "original": "(a final e as trocas de lado acompanham)"
            },
            {
              "original": "NOVO CAMPEONATO"
            },
            {
              "original": "por set{1}"
            },
            {
              "original": "duplas dos jogadores,"
            },
            {
              "original": "{1}dificuldade, nível da CPU e pontos do set"
            }
          ]
        },
        {
          "nome": "Novo campeonato · Mais opções",
          "itens": [
            {
              "original": "Cada jogador escolhe a sua dupla (jogadores na mesma dupla jogam juntos) ·"
            },
            {
              "original": "{1}Dificuldade das duplas da CPU · {2}"
            },
            {
              "original": "joga na dupla"
            },
            {
              "original": "Pontos do set"
            }
          ]
        },
        {
          "nome": "Campeonato em andamento",
          "itens": [
            {
              "original": "CAMPEONATO EM ANDAMENTO"
            },
            {
              "original": "Começar outro abandona o atual ({1}). Continuar e escolher os atletas?"
            },
            {
              "original": "Começar outro"
            }
          ]
        },
        {
          "nome": "Assistir",
          "itens": [
            {
              "original": "ASSISTIR"
            },
            {
              "original": "Partidas só da CPU desta chave · na partida, Start resume (o resto é simulado a partir do placar)"
            }
          ]
        },
        {
          "nome": "Regras oficiais",
          "itens": [
            {
              "original": "REGRAS OFICIAIS"
            },
            {
              "original": "Duplas, quadra de 18 × 9 m, rede de 2,20 m, máximo de 3 toques, sem tocar duas vezes seguidas."
            },
            {
              "original": "Mata-mata de 8 duplas: chave 1 = quartas de final, chave 2 = semifinal, chave 3 = final e disputa de 3º lugar."
            },
            {
              "original": "Quartas, semifinal e 3º lugar: set único de {1} pontos, 2 de diferença; troca de lado a cada {2} pontos."
            },
            {
              "original": "Final: melhor de 3 sets ("
            },
            {
              "original": "); troca a cada {1} (e a cada {2} no decisivo)."
            },
            {
              "original": "{1} tempo técnico por dupla na partida (no menu de pausa, com a bola parada); troca de lado sem pausa."
            },
            {
              "original": "Cara ou coroa no início: quem ganha escolhe o saque ou o lado (a outra dupla escolhe o que sobrou); no 2º set escolhe quem perdeu o sorteio; no 3º, novo sorteio."
            },
            {
              "original": "Nível da CPU: Escada (sobe a cada chave) ou Aleatório (sorteado para cada dupla). As partidas só da CPU podem ser assistidas."
            },
            {
              "original": "Prêmios:"
            }
          ]
        },
        {
          "nome": "Resultado da partida",
          "itens": [
            {
              "original": "{1}{2} VENCEU!"
            },
            {
              "original": "terminou em"
            },
            {
              "original": ". O campeonato segue até a final."
            },
            {
              "original": "Partida resumida (o resto foi simulado) ·"
            },
            {
              "original": "{1}º set"
            }
          ]
        },
        {
          "nome": "Premiação",
          "itens": [
            {
              "original": "· prêmio"
            },
            {
              "original": "Sua dupla:"
            },
            {
              "original": "PREMIAÇÃO"
            },
            {
              "original": "{1} · campeões:"
            },
            {
              "original": "· carteira {1}"
            },
            {
              "original": "Depositar no Modo História"
            }
          ]
        },
        {
          "nome": "Sala de troféus",
          "itens": [
            {
              "original": "sem prêmio"
            },
            {
              "original": "Nenhum campeonato terminado ainda."
            },
            {
              "original": "+ {1} mais antigos"
            },
            {
              "original": "SALA DE TROFÉUS"
            },
            {
              "original": "Carteira:"
            },
            {
              "original": "· {1} título(s)"
            }
          ]
        },
        {
          "nome": "Depositar no Modo História",
          "itens": [
            {
              "original": "DEPOSITAR NO MODO HISTÓRIA"
            },
            {
              "original": "Leva os {1} da carteira para um jogo salvo (a Giulia pode gastar nas lojas)"
            }
          ]
        }
      ]
    },
    {
      "id": "historiaNarracao",
      "nome": "Modo História · narração e falas",
      "partes": [
        {
          "nome": "Abertura (dia 1)",
          "itens": [
            {
              "original": "Urca, Rio de Janeiro. Uma manhã de sol.",
              "quem": "Narração"
            },
            {
              "original": "GIULIA! Bora! Hoje é a nossa primeira aula de futevôlei no CT!",
              "quem": "Zefa"
            },
            {
              "original": "Zefa... são sete da manhã. Eu nunca joguei isso na vida.",
              "quem": "Giulia"
            },
            {
              "original": "Por isso mesmo! O treinador Moacir é ótimo. Vai, pega os óculos e vamos.",
              "quem": "Zefa"
            },
            {
              "original": "Tá bom, tá bom... mas se eu passar vergonha, a culpa é sua.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Chegada ao CT da Urca",
          "itens": [
            {
              "original": "No CT da Urca, na areia da praia.",
              "quem": "Narração"
            },
            {
              "original": "Bom dia, meninas! Então essa é a famosa Giulia. Vamos começar pelo básico, na prática.",
              "quem": "Treinador Moacir"
            }
          ]
        },
        {
          "nome": "Talento nato",
          "itens": [
            {
              "original": "Giulia... você tem certeza de que nunca jogou? Isso é talento nato!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Semana que vem tem o campeonato do CT, três chaves. Quero vocês duas lá. A inscrição eu mesmo pago.",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Sério?! Ouviu isso, Giulia?",
              "quem": "Zefa"
            },
            {
              "original": "Talento nato? Hahaha! Na MINHA areia ninguém é talento nato sem passar por mim.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "Vamos ver se a novata aguenta uma partidinha rápida. Seis pontos. Topa?",
              "quem": "Marra Viteia"
            },
            {
              "original": "Rolando, deixa as meninas em paz. Elas acabaram de começar!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "...Eu topo.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Derrota para o Rei",
          "itens": [
            {
              "original": "Foi divertido. Volta quando aprender a jogar, novata.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "Não liga, Giulia. Aquele é o Rolando Carioca, o Rei do Futevôlei do Rio de Janeiro. E a Marra Viteia é a Rainha da Areia.",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Desculpa por isso. Não desanima: o campeonato do CT continua de pé. Vocês se inscrevem?",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Claro que sim!",
              "quem": "Zefa",
              "onde": [
                "Vitória sobre o Rei"
              ]
            },
            {
              "original": "Inscritas. Agora eu quero muito ganhar.",
              "quem": "Giulia"
            },
            {
              "original": "Giulia e Zefa se inscrevem e voltam para casa para descansar.",
              "quem": "Narração",
              "onde": [
                "Vitória sobre o Rei"
              ]
            }
          ]
        },
        {
          "nome": "Vitória sobre o Rei",
          "itens": [
            {
              "original": "...Sorte de principiante. Não se acostuma.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "Vocês ganharam do Rolando Carioca, o Rei do Futevôlei do Rio! E da Marra Viteia, a Rainha da Areia!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "O campeonato do CT é a próxima. Vocês se inscrevem?",
              "quem": "Treinador Moacir"
            }
          ]
        },
        {
          "nome": "Dia 2: campeonato do CT",
          "itens": [
            {
              "original": "Dia seguinte. O campeonato do CT da Urca é hoje!",
              "quem": "Narração"
            },
            {
              "original": "Te encontro no CT, na praia. Come alguma coisa antes, hein? E nada de ônibus: estão refazendo o asfalto.",
              "quem": "Zefa"
            }
          ]
        },
        {
          "nome": "Chave vencida",
          "itens": [
            {
              "original": "Boa! Passaram de chave. O prêmio é de vocês. Querem descansar ou comer alguma coisa antes da próxima?",
              "quem": "Treinador Moacir"
            }
          ]
        },
        {
          "nome": "Chave perdida",
          "itens": [
            {
              "original": "Não foi dessa vez. Respira, se cuida e tenta a chave de novo quando estiverem prontas.",
              "quem": "Treinador Moacir"
            }
          ]
        },
        {
          "nome": "Campeãs do CT da Urca",
          "itens": [
            {
              "original": "CAMPEÃS DO CT DA URCA! Eu sabia!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Vocês merecem: vou ensinar especiais novos para vocês.",
              "quem": "Treinador Moacir"
            },
            {
              "original": "Hm. Tenho que admitir... vocês foram boas mesmo.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "Se forem boas o bastante, a revanche é no campeonato da cidade: o Rio Futevôlei.",
              "quem": "Marra Viteia"
            },
            {
              "original": "Inscrição no CT de Copacabana, Posto 5. Se tiverem coragem.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "A gente vai estar lá.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Volta para casa às 22h",
          "itens": [
            {
              "original": "Já passa das 22h. Exausta, Giulia volta para casa e cai no sono... e acorda com Sono.",
              "quem": "Narração"
            }
          ]
        },
        {
          "nome": "Ônibus liberados",
          "itens": [
            {
              "original": "As obras do asfalto terminaram: os ônibus voltaram a passar pela Urca.",
              "quem": "Narração"
            },
            {
              "original": "Bora pegar o ônibus no ponto da esquina e ir para Copacabana!",
              "quem": "Zefa"
            }
          ]
        },
        {
          "nome": "Inscrição no Rio Futevôlei",
          "itens": [
            {
              "original": "CT do Posto 5, Copacabana. A sede do Rio Futevôlei.",
              "quem": "Narração"
            },
            {
              "original": "Inscrição para o Rio Futevôlei? Dez partidas, uma em cada bairro, na ordem. Quem vencer todas joga a final aqui, contra o Rei e a Rainha.",
              "quem": "Tião"
            },
            {
              "original": "Giulia e Zefa, do CT da Urca. Pode anotar!",
              "quem": "Zefa"
            },
            {
              "original": "Anotado. A primeira é na Barra da Tijuca, na Praia do Pepê. Boa sorte, meninas.",
              "quem": "Tião"
            }
          ]
        },
        {
          "nome": "Derrota no Rio Futevôlei",
          "itens": [
            {
              "original": "Ainda não foi... Bora se recuperar e voltar aqui com tudo.",
              "quem": "Zefa"
            }
          ]
        },
        {
          "nome": "Pronta para a final",
          "itens": [
            {
              "original": "DEZ VITÓRIAS, Giulia! Agora é a final, em Copacabana. Contra o Rolando e a Marra.",
              "quem": "Zefa"
            }
          ]
        },
        {
          "nome": "Antes da final",
          "itens": [
            {
              "original": "Então a novata da Urca chegou até aqui.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "Vamos ver se aprendeu alguma coisa desde aquela partidinha.",
              "quem": "Marra Viteia"
            },
            {
              "original": "Aprendi. Bora jogar.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Derrota na final",
          "itens": [
            {
              "original": "Quase, novata. Quase.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "A gente volta mais forte. A final continua esperando a gente.",
              "quem": "Zefa"
            }
          ]
        },
        {
          "nome": "Vitória na final",
          "itens": [
            {
              "original": "...Vocês ganharam. De verdade.",
              "quem": "Rolando Carioca"
            },
            {
              "original": "A areia tem uma nova rainha. Parabéns, Giulia.",
              "quem": "Marra Viteia"
            },
            {
              "original": "Eu sabia desde a primeira aula. Talento nato!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "GIULIA, RAINHA DA AREIA!",
              "quem": "Zefa"
            },
            {
              "original": "Nada disso seria possível sem você, Zefa.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Créditos",
          "itens": [
            {
              "original": "Giulia se tornou a Rainha da Areia do Rio de Janeiro.",
              "quem": "Narração"
            },
            {
              "original": "FIM — obrigado por jogar Rio Futevôlei!",
              "quem": "Narração"
            }
          ]
        },
        {
          "nome": "Dica do Difícil",
          "itens": [
            {
              "original": "Vença o Modo História no Difícil para descobrir um desafio extra...",
              "quem": "Narração"
            }
          ]
        },
        {
          "nome": "Epílogo",
          "itens": [
            {
              "original": "Na manhã seguinte...",
              "quem": "Narração",
              "onde": [
                "Durante o jogo (transições e partidas)"
              ]
            },
            {
              "original": "GIULIA! Acorda! O treinador está aqui!",
              "quem": "Zefa"
            },
            {
              "original": "Sinto muito pelo horário, campeã. Chegou um desafio de Niterói: o King Size quer duelar com vocês no CT da Urca. Agora!",
              "quem": "Treinador Moacir"
            },
            {
              "original": "...Nem um dia de descanso para a Rainha. Bora.",
              "quem": "Giulia"
            }
          ]
        },
        {
          "nome": "Antes do duelo com o King Size",
          "itens": [
            {
              "original": "Então essa é a Rainha da Areia do Rio? Do outro lado da baía a gente joga diferente.",
              "quem": "King Size"
            },
            {
              "original": "Vamos ver quanto tempo dura a coroa.",
              "quem": "Rainha Icaraí"
            }
          ]
        },
        {
          "nome": "Derrota para o King Size",
          "itens": [
            {
              "original": "Volta quando quiser, rainha. Niterói te espera.",
              "quem": "King Size"
            }
          ]
        },
        {
          "nome": "Vitória sobre o King Size",
          "itens": [
            {
              "original": "Respeito. A coroa é sua, dos dois lados da baía.",
              "quem": "King Size"
            },
            {
              "original": "Giulia e Zefa vencem o King Size de Niterói. FIM VERDADEIRO — parabéns!",
              "quem": "Narração"
            }
          ]
        },
        {
          "nome": "Durante o jogo (transições e partidas)",
          "itens": [
            {
              "original": "Mais tarde, no CT da Urca..."
            },
            {
              "original": "DESAFIO DO REI DA AREIA"
            },
            {
              "original": "Fim do dia 1"
            },
            {
              "original": "CT DA URCA · {1}"
            },
            {
              "original": "Prêmio da {1}: {2}."
            },
            {
              "original": "! (Pausa → Especiais)"
            },
            {
              "original": "RIO FUTEVÔLEI · PARTIDA {1} DE 10 · {2}"
            },
            {
              "original": "Vocês jogam muito. Mereceram."
            },
            {
              "original": "Vitória {1} de 10! Prêmio: {2}."
            },
            {
              "original": "{1} aprendeu um especial novo: {2}! (Pausa → Especiais)"
            },
            {
              "original": "Próxima parada: {1}!"
            },
            {
              "original": "GRANDE FINAL DO RIO FUTEVÔLEI"
            },
            {
              "original": "Prêmio da final: {1}."
            },
            {
              "original": "DUELO: KING SIZE DE NITERÓI"
            },
            {
              "original": "DESAFIO · {1}"
            },
            {
              "original": "Boa partida! Toma aqui: {1}. Volta amanhã para a revanche."
            },
            {
              "original": "Hoje foi nosso! Volta amanhã."
            }
          ]
        }
      ]
    },
    {
      "id": "historiaTelas",
      "nome": "Modo História · telas e menus",
      "partes": [
        {
          "nome": "Salvar",
          "itens": [
            {
              "original": "Salvar o jogo?"
            },
            {
              "original": "Salvar agora"
            },
            {
              "original": "Agora não"
            },
            {
              "original": "Jogo salvo!"
            },
            {
              "original": "Não foi possível salvar neste navegador"
            }
          ]
        },
        {
          "nome": "Objetivo (canto da tela)",
          "itens": [
            {
              "original": "Campeonato do CT da Urca · {1}: vá ao CT, na praia (à esquerda)"
            },
            {
              "original": "Pegue o ônibus (ponto na esquina) até Copacabana e se inscreva no Rio Futevôlei no CT do Posto 5"
            },
            {
              "original": "Rio Futevôlei · partida {1} de 10: {2} ({3})"
            },
            {
              "original": "GRANDE FINAL: volte a Copacabana, CT do Posto 5"
            },
            {
              "original": "Duelo contra o King Size de Niterói: CT da Urca"
            },
            {
              "original": "Rainha da Areia dos dois lados da baía! Desafie os CTs quando quiser"
            },
            {
              "original": "Rainha da Areia! Desafie os CTs quando quiser"
            }
          ]
        },
        {
          "nome": "Previsão do tempo",
          "itens": [
            {
              "original": "☀ tempo bom"
            },
            {
              "original": "☀ dia ensolarado normal"
            }
          ]
        },
        {
          "nome": "Faixa da partida",
          "itens": [
            {
              "original": "{1} · {2} pontos · CPU nível {3} · {4}"
            }
          ]
        },
        {
          "nome": "Comandos na tela",
          "itens": [
            {
              "original": "/ Enter continua"
            },
            {
              "original": "na mochila ×{1}"
            },
            {
              "original": "↑↓{1} escolhe ·"
            },
            {
              "original": "/ Enter confirma ·"
            },
            {
              "original": "/ Esc volta"
            }
          ]
        },
        {
          "nome": "Ponto de ônibus",
          "itens": [
            {
              "original": "Ponto de ônibus"
            },
            {
              "original": "Você tem {1} · passagem {2} · {3} min de viagem"
            },
            {
              "original": "· próxima partida do Rio Futevôlei"
            },
            {
              "original": "· CT do Posto 5"
            },
            {
              "original": "· duelo no CT da Urca"
            }
          ]
        },
        {
          "nome": "Casa da Giulia",
          "itens": [
            {
              "original": "Casa da Giulia"
            },
            {
              "original": "{1} · dormir encerra o dia (o clima de amanhã a lotérica já sabe)"
            },
            {
              "original": "Dormir até amanhã"
            },
            {
              "original": "novo dia às 6h · cura o Sono"
            },
            {
              "original": "Dia {1}",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Salvar o jogo",
              "onde": [
                "CT",
                "Pausa da história"
              ]
            }
          ]
        },
        {
          "nome": "CT",
          "itens": [
            {
              "original": "Jogar a {1}"
            },
            {
              "original": "contra {1} · nível {2} · prêmio {3} · 12 pontos"
            },
            {
              "original": "Inscrever-se no Rio Futevôlei"
            },
            {
              "original": "10 partidas, uma em cada bairro, e a final aqui"
            },
            {
              "original": "Rio Futevôlei · partida {1} de 10"
            },
            {
              "original": "· ensina {1} ({2})"
            },
            {
              "original": "contra {1} · nível {2} · prêmio {3} {4}"
            },
            {
              "original": "GRANDE FINAL"
            },
            {
              "original": "contra Rolando Carioca & Marra Viteia · {1} pontos · nível {2}"
            },
            {
              "original": "Duelo contra o King Size de Niterói"
            },
            {
              "original": "King Size & Rainha Icaraí · {1} pontos · nível 12"
            },
            {
              "original": "Desafiar a dupla do CT"
            },
            {
              "original": "já jogaram hoje — volte amanhã"
            },
            {
              "original": "contra {1} · {2} pontos · prêmio {3}"
            },
            {
              "original": "Rio Futevôlei"
            },
            {
              "original": "a próxima partida é em {1}"
            }
          ]
        },
        {
          "nome": "Lanchonete e Farmácia",
          "itens": [
            {
              "original": "Usar agora"
            },
            {
              "original": "Beber agora"
            },
            {
              "original": "Comer agora"
            },
            {
              "original": "a Giulia consome na hora (o bônus de atributo só vale na partida)"
            },
            {
              "original": "Guardar na mochila"
            },
            {
              "original": "para usar depois: Pausa → Mochila, ou na troca de lado das partidas"
            },
            {
              "original": "{1} na mochila"
            }
          ]
        },
        {
          "nome": "Lojas",
          "itens": [
            {
              "original": "Você tem {1} · {2}"
            },
            {
              "original": "é sua: vestir"
            },
            {
              "original": "comprar e vestir"
            },
            {
              "original": "Artigos Esportivos",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Você tem {1} · equipamento comprado vale para sempre"
            },
            {
              "original": "· é sua"
            },
            {
              "original": "{1} comprada!"
            }
          ]
        },
        {
          "nome": "Moda",
          "itens": [
            {
              "original": "Moda",
              "onde": [
                "Lojas",
                "Outros"
              ]
            },
            {
              "original": "Você tem {1} · o que a Giulia veste aparece nas partidas",
              "onde": [
                "Lojas"
              ]
            },
            {
              "original": "{1} peças"
            }
          ]
        },
        {
          "nome": "Academia",
          "itens": [
            {
              "original": "Academia",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Você tem {1} · forma física {2}/100"
            },
            {
              "original": "· já malhou hoje: risco de Lesionado, Fadiga, Sono ou Ansiedade!"
            },
            {
              "original": "Treino feito!"
            },
            {
              "original": "Malhou demais: {1}!"
            }
          ]
        },
        {
          "nome": "Spa",
          "itens": [
            {
              "original": "Spa",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Você tem {1}"
            },
            {
              "original": "· a Giulia não precisa agora"
            },
            {
              "original": "Renovada!"
            }
          ]
        },
        {
          "nome": "Lotérica",
          "itens": [
            {
              "original": "Cada legume/verdura é um grupo de 4 números (de 1 a 100)"
            },
            {
              "original": "Lotérica",
              "onde": [
                "Outros"
              ]
            },
            {
              "original": "Você tem {1} · previsão para amanhã: {2}"
            },
            {
              "original": "Fazer uma aposta"
            },
            {
              "original": "escolha 2 grupos; saem {1} números; se sair um número de cada grupo, ganha"
            },
            {
              "original": "× o bilhete"
            },
            {
              "original": "1º grupo"
            },
            {
              "original": "2º grupo"
            },
            {
              "original": "Valor do bilhete"
            },
            {
              "original": "prêmio"
            },
            {
              "original": "Desistir"
            },
            {
              "original": "GANHOU"
            },
            {
              "original": "Não foi dessa vez"
            },
            {
              "original": "Sorteados:"
            },
            {
              "original": "Apostar de novo"
            }
          ]
        },
        {
          "nome": "Pausa da história",
          "itens": [
            {
              "original": "{1} · Dia {2} · {3} · {4} · {5}"
            },
            {
              "original": "Mochila",
              "onde": [
                "Mochila"
              ]
            },
            {
              "original": "Especiais",
              "onde": [
                "Especiais"
              ]
            },
            {
              "original": "escolha o especial de ataque (□□) e o de defesa (○○)"
            },
            {
              "original": "Condições da Giulia",
              "onde": [
                "Condições da Giulia"
              ]
            },
            {
              "original": "o que não foi salvo se perde"
            }
          ]
        },
        {
          "nome": "Mochila",
          "itens": [
            {
              "original": "· equipamento:"
            },
            {
              "original": "Só a Giulia come e bebe. Fora da partida o consumível cura fome, sede ou marca; o bônus de atributo vale na troca de lado das partidas."
            }
          ]
        },
        {
          "nome": "Especiais",
          "itens": [
            {
              "original": "Especiais novos se aprendem vencendo campeonatos e as partidas do Rio Futevôlei"
            },
            {
              "original": "confirme para trocar ·"
            },
            {
              "original": "só esse aprendido"
            },
            {
              "original": "ainda não aprendeu nenhum"
            }
          ]
        },
        {
          "nome": "Condições da Giulia",
          "itens": [
            {
              "original": "peso {1}%"
            },
            {
              "original": "não pesam"
            },
            {
              "original": "A partir de {1}, fome tira Força e Agilidade e sede tira Pique e Precisão; forma abaixo de {2} tira 1 de tudo. No {3}: {4}. A Zefa não sente fome, sede nem cansaço."
            }
          ]
        },
        {
          "nome": "Avisos na rua",
          "itens": [
            {
              "original": "pegar o ônibus"
            },
            {
              "original": "entrar em casa"
            }
          ]
        },
        {
          "nome": "Jogos salvos",
          "itens": [
            {
              "original": "Dia {1} · {2}:{3} · {4} · R$ {5} · {6} · {7}"
            }
          ]
        }
      ]
    },
    {
      "id": "historiaNomes",
      "nome": "Modo História · nomes e lugares",
      "partes": [
        {
          "nome": "Dificuldades",
          "itens": [
            {
              "original": "CPU nível 1 a 8 · condições não pesam · comércio com desconto"
            },
            {
              "original": "CPU nível 3 a 10 · condições pesam pouco · preços normais"
            },
            {
              "original": "CPU nível 5 a 12 · condições pesam muito · comércio mais caro"
            }
          ]
        },
        {
          "nome": "CT da Urca (chaves)",
          "itens": [
            {
              "original": "CT da Urca",
              "onde": [
                "Bairros e CTs"
              ]
            },
            {
              "original": "1ª chave"
            },
            {
              "original": "2ª chave"
            }
          ]
        },
        {
          "nome": "Bairros e CTs",
          "itens": [
            {
              "original": "Urca"
            },
            {
              "original": "Copacabana"
            },
            {
              "original": "CT do Posto 5"
            },
            {
              "original": "Barra da Tijuca"
            },
            {
              "original": "CT da Praia do Pepê"
            },
            {
              "original": "Leme"
            },
            {
              "original": "CT do Leme"
            },
            {
              "original": "Ipanema"
            },
            {
              "original": "CT do Posto 9"
            },
            {
              "original": "Botafogo"
            },
            {
              "original": "CT da Enseada"
            },
            {
              "original": "Leblon"
            },
            {
              "original": "CT do Posto 12"
            },
            {
              "original": "São Conrado"
            },
            {
              "original": "CT da Praia do Pepino"
            },
            {
              "original": "Recreio dos Bandeirantes"
            },
            {
              "original": "CT da Praia do Pontal"
            },
            {
              "original": "Jacarepaguá"
            },
            {
              "original": "CT Privado da Freguesia"
            },
            {
              "original": "Flamengo"
            },
            {
              "original": "CT do Aterro"
            },
            {
              "original": "Ilha do Governador"
            },
            {
              "original": "CT da Praia da Bica"
            }
          ]
        },
        {
          "nome": "Ônibus",
          "itens": [
            {
              "original": "A prefeitura está renovando o asfalto: os ônibus não estão passando pela Urca."
            }
          ]
        },
        {
          "nome": "Outros",
          "itens": [
            {
              "original": "Lanchonete"
            },
            {
              "original": "Farmácia"
            }
          ]
        },
        {
          "nome": "Moda (seções)",
          "itens": [
            {
              "original": "Blusas"
            },
            {
              "original": "Shorts"
            },
            {
              "original": "Acessórios de cabeça"
            }
          ]
        },
        {
          "nome": "Loteria dos legumes",
          "itens": [
            {
              "original": "Alface"
            },
            {
              "original": "Abóbora"
            },
            {
              "original": "Abobrinha"
            },
            {
              "original": "Batata"
            },
            {
              "original": "Berinjela"
            },
            {
              "original": "Beterraba"
            },
            {
              "original": "Brócolis"
            },
            {
              "original": "Cebola"
            },
            {
              "original": "Cenoura"
            },
            {
              "original": "Chuchu"
            },
            {
              "original": "Couve"
            },
            {
              "original": "Espinafre"
            },
            {
              "original": "Inhame"
            },
            {
              "original": "Jiló"
            },
            {
              "original": "Mandioca"
            },
            {
              "original": "Maxixe"
            },
            {
              "original": "Milho"
            },
            {
              "original": "Pepino"
            },
            {
              "original": "Pimentão"
            },
            {
              "original": "Quiabo"
            },
            {
              "original": "Rabanete"
            },
            {
              "original": "Repolho"
            },
            {
              "original": "Rúcula"
            },
            {
              "original": "Tomate"
            },
            {
              "original": "Vagem"
            }
          ]
        }
      ]
    },
    {
      "id": "condicoes",
      "nome": "Condições e clima",
      "partes": [
        {
          "nome": "Marcas (condições)",
          "itens": [
            {
              "original": "Lesionado"
            },
            {
              "original": "Fadiga"
            },
            {
              "original": "Sono"
            },
            {
              "original": "Ansiedade"
            }
          ]
        },
        {
          "nome": "Clima",
          "itens": [
            {
              "original": "Normal"
            }
          ]
        },
        {
          "nome": "Efeitos dos consumíveis",
          "itens": [
            {
              "original": "sede −{1}"
            },
            {
              "original": "fome −{1}"
            },
            {
              "original": "Precisão",
              "onde": [
                "Especiais e níveis"
              ]
            },
            {
              "original": "+{1} {2} por {3} s"
            },
            {
              "original": "protegido do sol"
            },
            {
              "original": "sem {1} para curar"
            }
          ]
        }
      ]
    }
  ]
};
