# Rio Futevôlei — Game Design Document (versão 5.0)

**Estúdio:** Cachorrinho Na Rede Produções · **Estado em:** 25/11/2026 · **Versão de referência:** pasta `Rio Futevôlei 5.0`

> Este GDD descreve o jogo como ele é hoje, a partir do código e dos dados da 5.0. Os números citados são os
> valores padrão dos arquivos de dados e podem ser alterados nos editores (`docs/`). Substitui o GDD antigo
> (`Projeto Claude/4 - GDD.pdf`, da época da 1.x) como referência do estado atual.

---

## 1. Visão geral

| | |
|---|---|
| **Gênero** | Esporte arcade (futevôlei), com modo história leve de simulação de vida |
| **Plataforma** | Navegador (HTML5 + Three.js), publicado no itch.io; Steam no horizonte |
| **Câmera / perspectiva** | 2.5D: cenário 3D, atletas e bola em 2D; câmera lateral (como na TV) ou por trás da dupla |
| **Jogadores** | 1 a 4 locais (controle Xbox, PlayStation ou teclado; dois jogadores podem dividir o teclado) |
| **Formatos** | 1×1, 2×2 (padrão) e 3×3, sempre na quadra oficial de 18 × 9 m |
| **Idioma** | Português (Brasil) |
| **Público** | Quem gosta de jogos de esporte arcade e de luta de dupla, fãs de praia carioca, jogo de sofá com amigos |

**Frase de venda:** futevôlei 2 contra 2 nas praias do Rio, com golpes que param o tempo para mirar, especiais
com nome de bairro e um visual de colagem de revista, do Leme à Ilha do Governador.

### 1.1 Pilares

1. **Futevôlei de verdade, jogado como arcade.** Três toques, rede, troca de lado a cada 6 pontos, sets de 18
   com 2 de diferença (regras CBFv/FIFv). Mas cada toque é uma decisão curta e legível: segurar, mirar, soltar.
2. **Ler o jogo.** Hitbox visível em 3 partes, pausa para mirar, postura de cada golpe antes do toque, alvo e
   arco da bola nas ajudas visuais. Quem lê melhor a bola ganha.
3. **O Rio como personagem.** 12 bairros com CT, paisagem própria, comércio, ônibus, vida de praia, marcas
   fictícias, humor carioca.
4. **Tudo editável.** Regras, golpes, atletas, itens, clima, marcas, visual e teaser são dados editados em
   páginas próprias, que gravam direto no código. Nenhuma regra nova entra sem um editor.
5. **Justo com o jogador.** A CPU joga com as mesmas regras e a mesma hitbox; ela erra "como gente".
6. **Sofá primeiro.** Menus enxutos, sem rolagem, texto mínimo de 14 px, mesmo padrão de controle em todas as
   telas, de 1 a 4 jogadores.

---

## 2. Estrutura do jogo e fluxo de telas

```
Tela Jogadores (cada controle/teclado entra como J1–J4)
└── Menu inicial
    ├── Jogar
    │   ├── Modo Exibição  (partida rápida)
    │   ├── Modo Campeonato (mata-mata oficial com premiação)
    │   └── Modo História  (a saga de Giulia para virar Rainha da Areia)
    ├── Atletas
    │   ├── Criar Jogador (6 vagas)
    │   ├── Atletas da Colagem (elenco e personalidade)
    │   └── Mais atletas sugeridos (ideias para o elenco)
    ├── Tutorial (Treinador Moacir, CT da Urca)
    └── Configurações (controles, câmera, estilo artístico, ajudas)
```

Fluxo de uma partida: opções → seleção de atletas (grade estilo jogo de luta, cada jogador com o seu cursor) →
escolha dos especiais de cada atleta → nível das CPUs → tela de VS → cara ou coroa (ou sorteio automático) →
partida → pausas técnicas nas trocas de lado → resultado.

### 2.1 Padrão de controle dos menus (vale para todas as telas)

| Botão | Ação |
|---|---|
| Direcional | só navega, nunca muda valor |
| A (teclado: tecla de pulo) | aciona o botão / muda a opção para a direita |
| X | muda a opção para a esquerda |
| B (teclado: Esc) | leva o cursor ao Voltar (na pausa, volta direto ao jogo) |
| Start (teclado: Enter) | leva o cursor ao Avançar / Pronto! (na escolha de lado e no nível da CPU, começa) |
| Segurar Start 2 s | Pronto! direto (tempo editável) |

---

## 3. Mecânicas de partida

### 3.1 Regras

- **Três toques por time**; nas duplas e trincas o mesmo atleta não toca duas vezes seguidas (no 1×1 pode
  tocar até 3 vezes). Quem acabou de tocar fica semitransparente até poder tocar de novo.
- **Rede:** o atleta ainda toca na bola se no máximo 10% dela passou da rede.
- **Troca de lado** a cada 6 pontos somados; o placar acompanha o lado de cada dupla.
- **Vitória:** chegar aos pontos da partida com 2 de vantagem.
- **Cara ou coroa:** quem ganha escolhe saque ou lado (a CPU prefere o saque em 70% das vezes). Na Exibição
  pode ser automático.
- **Pausa técnica** nas trocas de lado (Exibição: 2 por time; Campeonato: 1 por dupla), onde cada atleta pode
  usar um consumível.

### 3.2 Controles na partida

Padrão de posição do Xbox em qualquer controle (o mapeamento padrão não muda). Dois modos por jogador:

| Ação | Modo Clássico (padrão) | Modo Novo |
|---|---|---|
| Mover | analógico / d-pad | analógico / d-pad |
| Ataque (bola rápida e longa) | X (segurar mira, soltar bate) | X (forte) |
| Defesa (bola alta e precisa) | B (segurar mira, soltar bate) | B (fraco) |
| Pulo | A (A + X / A + B = golpe no ar) | A |
| Carrinho | Y | Y |
| Especiais | dois toques: LB LB ataque 50% · X X ataque 100% · RB RB defesa 50% · B B defesa 100% | LB ataque · RB defesa (a barra decide: 100% → versão 100%, 50–99% → versão 50%); segurar LT + LB/RB troca o especial |
| Formação da dupla | RT | RT |
| Ajudas visuais | LT | Select |
| Pausa | Start | Start |

- **Mira do ataque** (por jogador): *Girando* (a seta gira até a direção do analógico, 360°/s) ou *Direta* (a
  seta vai na hora para onde o analógico aponta; sem direção, reto na rede). Padrão: Direta no modo Novo.
- **Teclado:** WASD/setas para mover e teclas de ação; teclado dividido para 2 jogadores (J1 à esquerda, J2 na
  metade direita / teclado numérico).
- **Calibração de controle** para controles genéricos; ícones Xbox ou PlayStation por jogador.

### 3.3 O toque: segurar, parar o tempo, mirar, soltar

1. Segurando X ou B, a **hitbox** aparece e o atleta anda a 75% da velocidade.
2. Quando a bola entra na hitbox, **o tempo para**: a tela escurece, só atletas, bola, rede e linhas brilham.
3. Uma **seta** aponta para onde a bola vai (vermelha e longa no ataque, azul e curta na defesa), com a área de
   queda no fim. O direcional gira a seta.
4. **Soltar o botão bate.** Depois de 3 s a decisão sai sozinha.
5. Bola longe do corpo: o atleta **desliza até ela** antes do toque.

No ar: **A + X** = cortada saindo a 45° na direção da seta; **A + B** = bola direto para a região do parceiro,
sem pausa. Depois do pulo o atleta fica parado ao aterrissar (de 2 s com Agilidade 1 até 0,16 s).

### 3.4 Hitbox em 3 partes

A hitbox é proporcional à **altura de cada atleta** (padrão 1,85 m; de 1,60 a 2,05 m). A parte em que a bola
entra e o número do toque sorteiam o nome e a animação do golpe; a trajetória é a do botão.

| Parte | Até (× altura) | Efeito na bola | 1º toque | 2º toque | 3º toque |
|---|---|---|---|---|---|
| **Inferior** (azul) | 0,40 | −10% altura, −10% precisão, −20% força, +30% distância, 50% de Banana Shot | Domínio de pé | Levantada de pé / de coxa | Chute colocado |
| **Tronco** (amarelo) | 0,90 | +15% distância, 20% de Banana Shot | Domínio de peito / de ombro | Levantada de peito / de ombro | Peito / Ombro |
| **Superior** (vermelho) | 1,39 | +10% altura, +10% precisão, +20% força | Domínio de cabeça | Levantada de cabeça | Cabeçada |

- **Banana Shot:** a bola curva para o lado no meio do caminho. Com as ajudas visuais aparecem 3 alvos no
  chão e só um é o verdadeiro.
- **Bônus de passe:** cada passe antes do ataque soma +35% de precisão e força (acumula até o 3º toque).

### 3.5 Trajetória e física

- Cada golpe define destino (distância, área de precisão), altura máxima e modelo físico.
- Nove modelos com gravidade, arrasto e efeito: parábola, parábola com arrasto, topspin, backspin, cravada,
  balão, largadinha, sidespin e saque flutuante.
- O ataque sempre passa a rede; se a bola fosse passar abaixo da fita, o pico sobe o mínimo necessário.
- A **nota da ação** (Ótimo, Bom, Ruim, Pior) passa adiante: um toque Ótimo deixa o próximo do time mais
  preciso e rápido; um Ruim empurra o atleta e espalha a bola.

### 3.6 Saque

- **X = saque forte**, **B = saque viagem**. O analógico desloca o alvo até 3 m em profundidade e 3,6 m na
  lateral (sem ajuda visual). Cada tipo tem força extra e chance de Banana Shot editáveis.

### 3.7 Carrinho

- Y: o atleta se joga com os pés na frente para salvar a bola longe. 7,5 m/s por 0,42 s, 0,6 s para levantar.
  (A velocidade de 7,5 é fixa por decisão do autor.)

### 3.8 Especiais

A **barra de especial** é individual e enche conforme o Pique. Cada atleta leva 4 especiais para a partida,
escolhidos na seleção, sem repetir: ataque 50%, ataque 100%, defesa 50% e defesa 100%.

| Nível | Custo na barra | Área de queda | Velocidade | Hitbox do especial |
|---|---|---|---|---|
| 50% | 50 | 70% da bola simples | ×1,25 | 80% |
| 100% | 100 | 45% da bola simples | ×1,45 | inteira (até 1,4 × altura) |

- Segurando o 2º toque o jogador mira; soltando, o especial fica **armado** por 1,2 s e sai na direção
  automática.
- **Levantada perfeita:** defesa especial no 1º ou 2º toque vai direto no parceiro, e o próximo toque dele ganha
  +25% (nível 50) ou +50% (nível 100) de precisão e força e hitbox maior.

**Especiais ativos (8):**

| Ataque | Defesa |
|---|---|
| Na Fita | Meia-Bicicleta |
| Pingo Envenenado | Sarrada |
| Shark Attack Supremo | Bicicleta |
| Pingo de Ombro | Escorpião |

**Especiais dos bairros (10, desligados, religáveis no editor):** Onda da Barra, Pedrada do Leme, Pôr do Sol de
Ipanema, Bondinho, Toque de Classe, Asa-Delta, Pedra do Pontal, Rasteira da Freguesia, Aterro Supremo e Maré da
Baía.

### 3.9 Formações (RT)

Três formações, trocadas em ordem, cada uma com posições para jogar e para receber o saque: **Rede e fundo**,
**Lado a lado** e **Diagonal**. O parceiro sem controle volta sozinho para a sua posição.

### 3.10 Atributos

Quatro atributos de 1 a 10 (os atletas originais somam 24). Fórmula: valor = base (atributo 5) + (atributo − 5) × por ponto.

| Atributo | O que faz |
|---|---|
| **Força** | velocidade da bola dos golpes e do saque (+10% por ponto) |
| **Agilidade** | velocidade na quadra (+3% por ponto) e recuperação depois de golpe, carrinho e queda |
| **Precisão** | o quanto a bola cai perto do centro da área mirada |
| **Pique** | velocidade da barra de especial (+8% por ponto) e o quanto a nota ruim pesa |

### 3.11 Condições, clima e consumíveis

- **Fome e sede** sobem a cada ponto (o sol forte dá mais sede). Acima de 70 tiram atributos.
- **Marcas** (Modo História): Lesionado (−1 Agilidade), Fadiga (−1 Pique), Sono (−1 Força), Ansiedade (−1 Precisão);
  fora de forma tira 1 de tudo.
- **Clima** (sorteado ou escolhido; 70% de dia normal no sorteio):
  - **Chuva:** a área do alvo cresce 30% (menos precisão); luz baixa, neblina e gotas.
  - **Vento forte:** a bola desvia até ±11° (editável); poeira e arrasto.
  - **Sol forte:** o Pique cai a cada toque (protetor anula; viseira corta pela metade); luz quente.
- **Consumíveis** (nas pausas técnicas): Mate, Suco, Brownie, Sanduíche (curam fome ou sede e dão bônus de atributo
  por alguns segundos), Protetor solar, Anestésico e Tônico.

### 3.12 CPU

- **12 níveis:** Turista, Banhista, Iniciante, Peladeiro, Racha de domingo, Amador, Semiprofissional,
  Profissional, Circuito Carioca, Elite, Seleção e Lenda. Calibrados por simulação para subir em degraus iguais.
- A CPU reage com atraso variável, lê mal o ponto de queda, corrige tarde e às vezes pega mal na bola.
- **Árvore de decisão** por toque (ex.: "perto da rede e defesa no fundo → pingo"); a esperteza do nível é a
  chance de seguir a árvore.
- Nível único para todas as CPUs ou um nível por atleta.

---

## 4. Modos de jogo

### 4.1 Modo Exibição

Partida rápida para 1 a 4 jogadores. Na tela principal: Jogadores, **pontos** (6, 9, 12, 15, 18 ou 21),
**arena** (CT de um dos 12 bairros) e **nível da CPU**. Em "Mais opções": clima (normal, chuva, vento, sol,
combinações ou aleatório), formato (1×1, 2×2, 3×3), controle (a dupla toda ou só o meu atleta), nível de cada
CPU, sorteio (automático ou cara ou coroa) e quais consumíveis valem nas pausas. Com 2 ou mais jogadores, cada
um escolhe o lado na seleção (versus ou cooperativo).

### 4.2 Modo Campeonato

- **Mata-mata de 8 duplas** com regras oficiais: quartas (chave 1), semifinal (chave 2), disputa de 3º lugar e
  final em melhor de 3 sets (18, 18 e 15; troca de lado a cada 6, e a cada 5 no decisivo).
- **Dificuldade** Fácil / Médio / Difícil, com nível das CPUs em **escada** (Fácil 1-3-5, Médio 3-6-9,
  Difícil 4-8-12) ou **aleatório** dentro da faixa.
- 2 a 4 jogadores podem ter duplas próprias; duplas humanas se enfrentam.
- Partidas só da CPU podem ser assistidas ou simuladas.
- **Premiação:** troféu e medalhas (1º, 2º, 3º) e R$ 300 / 150 / 80 numa carteira, que pode ser depositada no
  Modo História. **Sala de troféus.**

### 4.3 Modo História: "a saga de Giulia para se tornar Rainha da Areia"

1 jogador (Giulia) ou 2 jogadores (Giulia e Zefa); dificuldade Fácil / Médio / Difícil (faixa de nível da CPU,
peso das condições e preço do comércio); 3 vagas de save.

**Ato 1: Urca**
1. Zefa acorda a Giulia às 7h para a primeira aula de futevôlei.
2. Tutorial no CT da Urca com o Treinador Moacir.
3. Desafio contra **Rolando Carioca e Marra Viteia** (o Rei e a Rainha), nível 12, 6 pontos.
4. Bairro livre com relógio: 1 dia = 12 min reais, das 6h às 22h. Às 22h a Giulia volta para casa com Sono.
5. Campeonato do CT da Urca (3 chaves, R$ 40 / 60 / 100). O treinador ensina **Shark Attack Supremo** e
   **Pingo Envenenado**. As obras acabam e o ônibus volta.

**Ato 2: Rio Futevôlei**
1. Inscrição no CT do Posto 5 (Copacabana).
2. **10 partidas em ordem**, uma por bairro (12 pontos, prêmio crescente): Barra, Leme, Ipanema, Botafogo,
   Leblon, São Conrado, Recreio, Jacarepaguá, Flamengo e Ilha. Vitórias ensinam especiais: 1ª Na Fita,
   3ª Sarrada, 5ª Pingo de Ombro, 7ª Escorpião (as outras "a criar").
3. **Final em Copacabana** contra Rolando e Marra (15 pontos, R$ 500).
4. **Epílogo (Difícil):** duelo contra **King Size e Rainha Icaraí**, de Niterói, no CT da Urca.

**Entre partidas:** ônibus entre bairros (40 min de jogo), compras, desafio da dupla de cada CT (1 por dia, 9
pontos, R$ 25), academia, spa, loteria, dormir e salvar.

**Economia e comércio**

| Loja | O que vende |
|---|---|
| Lanchonete | Mate, Suco, Brownie, Sanduíche (comer agora ou guardar na mochila) |
| Farmácia | Protetor solar, Anestésico (cura Lesionado), Tônico (cura Sono) |
| Artigos esportivos | Viseira, Meias de neoprene (+1 Agilidade), Tornozeleira (malhar não lesiona) |
| Moda | blusas, shorts e acessórios que mudam o visual da Giulia |
| Lotérica | bilhetes em grupos de legumes, 5 números sorteados, paga 10×; anuncia o clima de amanhã |
| Spa | cura Fadiga, Sono e Ansiedade (1 h) |
| Academia | +80 de forma física (1 h); malhar duas vezes no dia arrisca uma marca |

Fome e sede sobem com o relógio e nas partidas; a forma cai um pouco por noite. A mochila abastece as trocas de
lado.

### 4.4 Tutorial

Treino 1×1 sem placar com o Treinador Moacir, em 9 etapas: andar, ataque, defesa, mirar, cortada no ar, passe
no ar, carrinho, especiais e fechamento (formação e ajudas). Cada etapa termina quando o jogador faz o
fundamento; dá para pular etapas.

### 4.5 Criar Jogador

6 vagas próprias na grade de seleção. Nome, pele, cabelo e cor, chapéu, blusa, bermuda, pulso, rosto, altura
(1,60 a 2,05 m), especial e atributos (1 a 10, somando 24). Inclui as peças da Colagem. Prévia animada.

---

## 5. Personagens

### 5.1 Elenco jogável (12 vagas + 6 criadas + 2 de chefes, ainda bloqueadas)

| Atleta | For | Agi | Pre | Piq | Especial | Personalidade / visual |
|---|---|---|---|---|---|---|
| **Giulia** | 7 | 6 | 5 | 6 | Bicicleta | protagonista da história; roxo, rabo de cavalo, óculos de estrela |
| **Zefa** | 5 | 8 | 6 | 5 | Meia-Bicicleta | melhor amiga e parceira; amarelo e verde, black power |
| **Tubarão** | 9 | 4 | 5 | 6 | Shark Attack Supremo | o atacante bruto; moicano azul, dente de tubarão |
| **Pipoca** | 4 | 6 | 9 | 5 | Pingo Envenenado | a precisa; chapéu de pescador, sardas |
| **Dráuzio** | 6 | 4 | 7 | 7 | Sarrada | defensor; bigode, vermelho e branco |
| **Varella** | 5 | 8 | 5 | 6 | Escorpião | ágil; loiro, óculos escuros |
| **Tito Barulho** | 6 | 4 | 8 | 6 | Sarrada | merdeiro, meio punk, um amor; chapéu-coco, barba, câmera, spikes |
| **Dadá Girafa** (2,02 m) | 5 | 6 | 6 | 7 | Pingo de Ombro | divertida, estranha, caseira; chifrinhos, blusa de girafa, faz crochê |
| **Mestre Arcano** | 5 | 5 | 8 | 6 | Escorpião | cartomante teatral da praia; fala com a bola antes do saque |
| **Rosa Choque** | 4 | 7 | 8 | 5 | Na Fita | tímida e intensa; nunca sorri e nunca pisca |
| **Carneiro Zen** | 5 | 5 | 6 | 8 | Meia-Bicicleta | calmo demais; só a mosca o tira do sério |
| **Seu Pé de Pato** | 7 | 3 | 7 | 7 | Pingo Envenenado | rabugento gente boa; joga de pé de pato |

Sugestão de próximo atleta já registrada no editor Visual: **Nunca Esconde** (diva colecionadora, vaidosa,
generosa e barulhenta).

### 5.2 Personagens da história (32 atletas dos CTs)

- **Treinador Moacir** (CT da Urca, mentor e tutorial).
- **Rolando Carioca e Marra Viteia:** o Rei e a Rainha, chefes da final.
- **King Size e Rainha Icaraí:** chefes de Niterói (epílogo).
- Uma dupla por CT, com nomes de praia: Bia Gaivota, Nina Siri, Caco Mergulho, Duda Onda, Ivo Paredão, Dandara
  Fogo, Tião Salva-Vidas, Jaque Copacabana, Kadu Condomínio, Thaís Pepê, Seu Pedro Pedra, Lia do Leme, Caio
  Posto 9, Bel Arpoador, Guga Enseada, Mari Mourisco, Arthur Classe, Vivi Leblon, Pipo Asa-Delta, Nanda Pepino,
  Rafa Pontal, Kel Recreio, Beto Freguesia, Sol Taquara, Fábio Aterro, Clara Flamengo, Zé da Bica e Iara Ilhéu.

---

## 6. Cenários: os 12 bairros

| Bairro | CT | Paisagem | Comércio |
|---|---|---|---|
| Urca (casa da Giulia) | CT da Urca | Pão de Açúcar | lanchonete, moda, lotérica, spa |
| Copacabana | CT do Posto 5 | Posto 5 | lanchonete, moda, farmácia, esportes |
| Barra da Tijuca | CT da Praia do Pepê | condomínios | academia, moda, spa, esportes |
| Leme | CT do Leme | Pedra do Leme | lanchonete, moda, farmácia, lotérica |
| Ipanema | CT do Posto 9 | Posto 9 / Dois Irmãos | lanchonete, moda, academia, spa |
| Botafogo | CT da Enseada | enseada | academia, esportes, lotérica, spa |
| Leblon | CT do Posto 12 | Leblon | moda, farmácia, academia, spa |
| São Conrado | CT da Praia do Pepino | Pedra da Gávea | moda, academia, esportes, spa |
| Recreio dos Bandeirantes | CT da Praia do Pontal | Pedra do Pontal | lanchonete, academia, moda, farmácia |
| Jacarepaguá | CT Privado da Freguesia (sem praia) | montanhas | farmácia, academia, lotérica, spa |
| Flamengo | CT do Aterro | Aterro | lanchonete, farmácia, lotérica, academia |
| Ilha do Governador | CT da Praia da Bica | baía | farmácia, lanchonete, esportes, lotérica |

- **Arena 3D** (Copacabana como base): mar com ondas, coqueiros, guarda-sóis, quiosques, vida de praia passando.
- **Bairro na história:** vista de lado (praia, calçadão, quarteirões, ponto de ônibus), céu que acompanha a hora,
  interiores das lojas.

### 6.1 Marcas fictícias (publicidade na arena)

SunBurn (filtro solar), AraBom (comida árabe), Calango Lindo (óculos), Chimamate (mate), Angra (água), Su Caza
(bolas), Cambitos (pré-treino), VáPralá (inglês) e Coentro Verde (comida natural). Aparecem em 16 placas
(rodízio a cada 15 s), na faixa do avião (uma passagem por minuto) e na bandeirinha do poste (a cada 20 s).

---

## 7. Arte

- **Colagem (padrão da 5.0):** recortes de revista colados na areia, entre cartaz hippie dos anos 70, capa de
  CD de rock dos anos 80/90 e humor de quadrinho. Cenário com retícula nas sombras, vermelho desalinhado, céu em
  mosaico de fim de tarde (lavanda para pêssego), contorno e fibra de papel. Atletas sarados, olhar "tô nem aí",
  sorriso de canto, tatuagens e correntes opcionais, recortados com borda de papel e sombra. Regra de tom:
  meio punk, meio chique, bonito, nunca grotesco.
- **Pincel:** brush pen, cores chapadas em 2 tons, contorno mais grosso do lado da sombra.
- **Cartoon:** a arte superdeformed das primeiras versões.
- Atletas desenhados proceduralmente em 2D (peças combináveis), com postura própria antes de cada golpe
  (leitura de jogo). A publicidade é desenhada fora do filtro, para ficar legível.
- Câmeras: lateral (padrão) ou por trás da dupla, seguindo a bola de leve ou fixa.

## 8. Áudio

- **Efeitos sonoros sintetizados** no navegador (WebAudio), ainda **provisórios**.
- **Trilha do teaser:** ska-rock dos anos 90 tocado pelo navegador, sem arquivo de áudio.
- Não há trilha de menu nem de partida, nem vozes.

## 9. HUD e interface

- Placar por lado, barras de especial individuais, nota da ação (brilho dourado, branco, laranja ou vermelho),
  legenda dos golpes possíveis no toque atual (desligável).
- Ajudas visuais (LT ou Select): brilho da nota, arco da trajetória, alvo no chão e os 3 alvos do Banana Shot.
- Telas sem rolagem, texto ≥ 14 px; em telas baixas, os menus se dividem em colunas.

## 10. Ferramentas e editores (`docs/`, servidor local na porta 8769)

| Editor | Grava | O que edita |
|---|---|---|
| Partida 5.0 | `src/data/partida5.js` | altura, hitbox e golpes por parte, especiais e níveis, formações, saque, controle, tempos, atributos, campeonato, especiais na história |
| Golpes | `src/data/tilt.js` | trajetórias dos golpes e especiais (distância, área, altura, modelo, velocidade) |
| Atletas | `src/data/athletes.js` | atletas da história, visual, atributos, especiais, duplas de cada CT |
| Itens | `src/data/items.js` | itens das lojas, preço, efeito, ícone ou imagem |
| Marcas | `src/data/brands.js` | marcas, cores, logo ou imagem, peso no rodízio |
| Clima | `src/data/weather.js` | chuva, vento e sol: efeitos, visual e sorteio |
| Visual | `src/data/colagem.js` | paleta e filtros da Colagem, atletas e sugestões |
| Teaser | `src/data/teaser.js` | clipe de 1:30 e versão de 30 s |
| Teste de telas | (nenhum) | confere todas as telas em 3 tamanhos |

Todos com desfazer e refazer (Ctrl+Z / Ctrl+Y). O teaser em vídeo é gerado pelo próprio jogo. Um script gera o
pacote para o itch.io.

## 11. Histórico de versões

- **1.x:** primeira versão, mira em grade 3×3.
- **2.0:** golpes em dados, física real, editor de golpes, Kids Mode, árvore de decisão da CPU.
- **3.0:** balanceamento medido por simulação (passes no parceiro, nota que passa adiante, tempo do aperto).
- **4.0:** mecânica de pausa e mira 360°, Modo História (Urca e Rio Futevôlei), Exibição com clima e consumíveis,
  Tutorial, editores de atletas, marcas, itens e clima.
- **5.0:** novos controles (Clássico e Novo), hitbox em 3 partes, especiais 50%/100%, Banana Shot, visual
  Colagem e 6 atletas novos, Modo Campeonato, 1 a 4 jogadores, menus enxutos, teaser.

---

## 12. Lacunas e roadmap

**Conteúdo incompleto**
- 6 das 10 vitórias do Rio Futevôlei não ensinam especial ("a criar").
- 10 especiais dos bairros desligados (podem voltar como recompensa da história).
- As 2 vagas de chefes da grade de seleção estão bloqueadas.
- Sugestões de atletas novos ainda não implementadas (ex.: Nunca Esconde).
- Kids Mode e o modo de mira antigo ainda existem no código, mas estão fora dos menus da 5.0.

**Áudio:** trilha de menu e de partida, sons finais de golpes, torcida e ambiente de praia, vozes ou falas curtas.

**Engine** (plano em `docs/engine-arquitetura.md`): barramento de eventos formal, poses em quadros-chave com
linha do tempo, folhas de eventos ("quando X, se Y, faça Z"), API de mods, editor de cenário 3D, simulação
determinística com semente (replays e testes).

**Perguntas em aberto do autor**
- Voltar o botão "Pronto!" na tela de Consumíveis?
- Esconder o arco da trajetória no Banana Shot?
- No Modo História com controle Novo, mostrar 2 especiais em vez de 4?
- Força e Banana Shot do saque também para a CPU (hoje sim)?

**Publicação:** itch.io (pacote pronto); Steam como próximo passo (exige trilha, conquistas e suporte a controle
completo).
