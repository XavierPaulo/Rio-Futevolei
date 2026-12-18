// 5.0: textos do Manual de controles (docs/manual-controles.html: ver, imprimir em PDF e editar).
// Editado pela própria página do manual (aba "Editar textos"), que regrava o arquivo a partir da linha
// do export: o que vem depois dela é JSON puro.
//   Nos textos, entre chaves, viram o botão certo de cada versão (Teclado, PlayStation, Xbox), seguindo
//   a troca de botões do editor da Partida (aba Controle):
//     {A} ataque (X no Xbox) · {B} defesa (B) · {C} pulo e "aperta" nos menus (A) · {D} carrinho (Y)
//     {L} LB · {R} RB · {L2} LT · {R2} RT · {start} Menu/Options (no teclado, Enter) · {pausa} pausa
//     (no teclado, Esc ou P) · {sel} View/Share · {voltar} B nos menus (no teclado, Esc) · {dir} direcional
//   e números do jogo: {pausaMax} s de mira até bater sozinho · {armado} s que o especial fica guardado ·
//   {segurar} s segurando Start para o Pronto!
//   partes: id, num, titulo, sub, cor (menus | jogo | novo = Modo Padrão, os especiais), etiqueta (o selo de cada cartão)
//   cartoes: titulo; linhas = [[botões, texto]] (tabela); passos = [texto] (lista numerada);
//            texto (parágrafo); dica (caixa 💡)
export default {
  "titulo": "Manual de controles",
  "intro": "Este manual tem 3 partes. Leia na ordem.",
  "avisoCor": "Cada parte tem uma cor: roxo para os menus, verde para o básico da partida e azul para os especiais.",
  "avisoBotoes": "Se o jogo mostrar outros símbolos nos botões, escolha o tipo certo na tela Jogadores ({D} troca entre Xbox e PlayStation).",
  "partes": [
    {
      "id": "menus",
      "num": "1",
      "titulo": "Menus",
      "sub": "Andar pelas telas, escolher e voltar.",
      "cor": "menus",
      "etiqueta": "MENUS",
      "cartoes": [
        {
          "titulo": "Os 5 botões dos menus",
          "linhas": [
            [
              "{dir}",
              "Cima e baixo andam pelas opções. ◀ ▶ muda a opção escolhida (onde não há opção para mudar, vai para o botão do lado)."
            ],
            [
              "{C}",
              "Aperta o botão escolhido. Numa opção com setas ◀ ▶, muda para a direita ▶."
            ],
            [
              "{A}",
              "Numa opção com setas ◀ ▶, muda para a esquerda ◀."
            ],
            [
              "{voltar}",
              "Leva o cursor até o Voltar. Aperte {C} para voltar de verdade."
            ],
            [
              "{start}",
              "Leva o cursor até o Avançar ou Pronto!. Aperte {C} para seguir."
            ],
            [
              "Segure {start} por {segurar} s",
              "Pula tudo e vai direto para o Pronto! (bom quando já está tudo escolhido)."
            ]
          ],
          "dica": "Regra de ouro: cima e baixo andam, ◀ ▶ muda. Quem aperta é o {C}."
        },
        {
          "titulo": "Tela Jogadores: entrar no jogo",
          "texto": "É a primeira tela. Cada pessoa entra com o seu controle. Quem não entrar não joga.",
          "passos": [
            "Aperte {C} para o seu controle entrar.",
            "Quer mudar o seu número (J1, J2…)? Use ◀ ▶ no direcional.",
            "{D} troca o desenho dos botões (Xbox ou PlayStation).",
            "Para sair, aperte {voltar}.",
            "Todo mundo dentro? Aperte {start} para começar."
          ]
        },
        {
          "titulo": "Escolher os atletas",
          "linhas": [
            [
              "{dir}",
              "Anda pela grade de atletas."
            ],
            [
              "{C}",
              "Escolhe o atleta."
            ],
            [
              "{voltar}",
              "Desfaz a última escolha."
            ],
            [
              "{D}",
              "Marca que você quer trocar os especiais antes da partida (aparece uma tela só para isso)."
            ]
          ],
          "texto": "Tela dos especiais: {dir} cima/baixo escolhe a linha · ◀ ▶ (ou {C} / {A}) troca · {start} vai para a próxima página e, no fim, fica Pronto! · {voltar} volta. Nível da CPU: {dir} cima/baixo escolhe o atleta da CPU · ▶ ou {C} aumenta · ◀ ou {A} diminui · {start} começa a partida. Escolher o lado (duas pessoas ou mais): {C} confirma o lado · {start} começa."
        },
        {
          "titulo": "Pausa",
          "linhas": [
            [
              "{pausa}",
              "Pausa a partida."
            ],
            [
              "{voltar}",
              "Na pausa: volta direto para o jogo."
            ]
          ],
          "texto": "Na pausa tem Continuar, Comandos (os botões na tela, com dicas) e Configurações. No Tutorial, tem também Pular esta lição."
        },
        {
          "titulo": "Tutorial: aprender jogando",
          "texto": "No menu inicial, escolha Tutorial. O Treinador Moacir ensina uma lição por vez: o texto aparece grande no meio da tela; leia e aperte {C} para começar. Enquanto você pratica, o texto fica menor na tela. Ao terminar, aperte {C} para a próxima lição. No Tutorial não tem placar."
        }
      ]
    },
    {
      "id": "jogo",
      "num": "2",
      "titulo": "Jogar: o básico",
      "sub": "Andar, bater, pular, sacar e a barra de especial.",
      "cor": "jogo",
      "etiqueta": "JOGAR",
      "cartoes": [
        {
          "titulo": "Os botões da partida",
          "linhas": [
            [
              "{dir}",
              "Andar e apontar para onde a bola vai."
            ],
            [
              "{A}",
              "Segure: ataque (bola rápida e longa)."
            ],
            [
              "{B}",
              "Segure: defesa (bola alta, curta e precisa)."
            ],
            [
              "{C}",
              "Pular."
            ],
            [
              "{D}",
              "Carrinho (se jogar com os pés na frente)."
            ],
            [
              "{sel}",
              "Troca a formação da dupla (quem fica na rede e quem fica no fundo)."
            ],
            [
              "{pausa}",
              "Pausa."
            ]
          ]
        },
        {
          "titulo": "Como bater na bola",
          "passos": [
            "Segure {A} (ataque) ou {B} (defesa) antes de a bola chegar. Aparece uma área colorida em volta do atleta.",
            "Quando a bola entra na área, o tempo para.",
            "Aponte com {dir} para onde você quer mandar a bola: a seta aparece ali e gira a partir de onde você apontou.",
            "Quanto mais tempo você mira, mais a seta estica e mais longe a bola vai (a área onde ela cai cresce junto e a tela treme cada vez mais).",
            "Solte o botão: o atleta bate. (Se você demorar {pausaMax} s, ele bate sozinho.)"
          ],
          "dica": "A parte do corpo em que a bola entra escolhe o golpe: embaixo é o pé, no meio o peito ou ombro, em cima a cabeça."
        },
        {
          "titulo": "Pular e bater no ar",
          "passos": [
            "Aperte {C} para pular.",
            "No ar, segure {A} para um ataque no ar: a bola desce a 45° para onde a seta aponta (você mira igual no chão).",
            "Ou aperte {B}: a defesa no ar vai direto para o seu parceiro, sem mirar."
          ]
        },
        {
          "titulo": "Passar para o parceiro",
          "texto": "Futevôlei é em dupla: são até 3 toques do seu lado. Receba com {B} e aponte a seta para o seu parceiro; ele levanta para você e, no 3º toque, você manda para o outro lado com {A}.",
          "dica": "O Banana Shot (a bola que faz curva) só sai no ataque {A} e no saque, nunca na defesa {B}."
        },
        {
          "titulo": "Carrinho",
          "texto": "Aperte {D} para se jogar atrás de uma bola longe. Ele vai para onde o direcional aponta. Sem apontar nada, vai na direção da bola. Depois do carrinho o atleta fica um pouquinho no chão."
        },
        {
          "titulo": "Sacar",
          "passos": [
            "Antes de sacar, {dir} para cima e para baixo muda o lugar do saque.",
            "Segure {A} para o saque forte ou {B} para o saque viagem.",
            "Aponte com {dir} e solte."
          ]
        },
        {
          "titulo": "A barra de especial",
          "texto": "Cada atleta tem uma barra que enche durante o jogo. Com 50% da barra você já pode usar um especial de 50% (mais fraco). Com a barra cheia (100%) você pode usar um especial de 100% (mais forte). Tem especial de ataque e especial de defesa. A defesa especial no 1º ou 2º toque vai direto no parceiro e deixa o próximo toque dele mais forte.",
          "dica": "Como soltar e trocar o especial está na parte 3."
        }
      ]
    },
    {
      "id": "novo",
      "num": "3",
      "titulo": "Especiais (Modo Padrão)",
      "sub": "Especial com um toque só no botão de ombro.",
      "cor": "novo",
      "etiqueta": "ESPECIAIS",
      "cartoes": [
        {
          "titulo": "Os 2 botões de especial",
          "linhas": [
            [
              "{L}",
              "Especial de ataque (um toque)."
            ],
            [
              "{R}",
              "Especial de defesa (um toque)."
            ]
          ],
          "texto": "A barra escolhe a força: de 50% até quase cheia sai o especial de 50% (mais fraco); com a barra cheia sai o de 100% (mais forte).",
          "dica": "Não tem toque duplo: {A} {A} e {B} {B} são só golpes normais."
        },
        {
          "titulo": "Como soltar um especial",
          "passos": [
            "Aperte {L} (ataque) ou {R} (defesa) uma vez antes de a bola chegar. Se quiser mirar, continue segurando.",
            "Quando a bola chega, o tempo para: aponte com {dir} e solte. Soltou antes de a bola chegar? O especial fica guardado por {armado} s e sai sozinho quando a bola chegar."
          ]
        },
        {
          "titulo": "Virar especial no meio da mira",
          "texto": "O tempo parou num golpe normal? Aperte {L} ou {R} e o golpe vira especial."
        },
        {
          "titulo": "Trocar de especial durante o jogo",
          "linhas": [
            [
              "{L2}",
              "Troca o especial de ataque pelo próximo."
            ],
            [
              "{R2}",
              "Troca o especial de defesa pelo próximo."
            ]
          ],
          "texto": "Um toque só. Um anel em cima do atleta mostra qual ficou."
        },
        {
          "titulo": "Formação da dupla",
          "texto": "{sel} troca a formação da dupla (quem fica na rede e quem fica no fundo).",
          "dica": "As ajudas visuais (o caminho da bola, o alvo no chão e a nota de cada toque) ligam e desligam em Configurações → Ajudas."
        },
        {
          "titulo": "Na escolha dos especiais",
          "texto": "Cada atleta leva 2 especiais: um de ataque (no {L}) e um de defesa (no {R}). No Modo História também."
        }
      ]
    }
  ],
  "rodape": "Rio Futevôlei 5.0 · Cachorrinho Na Rede Produções · manual gerado a partir dos botões do jogo (editor da Partida → Controle)."
};
