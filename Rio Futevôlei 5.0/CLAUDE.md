# Rio Futevôlei 5.0 — instruções para o Claude

Responda sempre em **português**. Na dúvida, **pergunte** antes de fazer.

## Regras do autor (obrigatórias)
1. **Altere apenas o que for pedido. Nada além.** Se uma mudança pedida exigir mexer em outra coisa, pergunte e peça autorização antes.
2. **Pergunte antes de remover qualquer coisa do jogo** (itens de menu, opções, telas, controles), mesmo que algo novo pareça substituir.
3. Se alguma regra pedida entrar em conflito com como o jogo roda hoje, **avise e não modifique sem confirmação**.
4. "Troca de botão": **não troque os botões** (mapeamento padrão fica como está).
5. "Gravação de verdade": **mantenha em 7.5** (velocidade do carrinho).
6. **Não atualize `docs/comandos.html`** (é o manual da versão 3.0 e fica como está).
7. **Tudo novo precisa ser editável** nos editores locais (`docs/`).
8. Telas: **sem rolagem** em lugar nenhum; texto com **no mínimo 14 px**; em telas pequenas, **dividir** em mais telas/colunas em vez de encolher.
9. As versões anteriores (pastas irmãs 2.0, 3.0, 4.0) ficam **intactas**.
10. Nos testes, **não altere as configurações reais do jogador** (localStorage); se mexer, restaure.
11. **Padrão de controle dos menus** (vale para todo menu, inclusive os novos; `Port.menu()` em `src/input.js`):
    Start (teclado: Enter) só leva o cursor ao Avançar / Pronto! · A (teclado: tecla de pulo) acessa o botão e muda
    a opção para a direita · X muda a opção para a esquerda · B (teclado: Esc) só leva o cursor ao Voltar (na pausa,
    B volta direto ao jogo) · direcional: ↑↓ navega e ◀▶ muda o valor da opção (fora das opções, ←→ vai para o botão ao lado) ·
    **telas com opções sempre em uma coluna só** (nunca lado a lado: ◀▶ não pode pular de opção/seção) · segurar Start 2 s (editável) = Pronto! direto ·
    na escolha de lado e no nível da CPU, Start começa.

## Como rodar
- Servidor: `powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8769` (ou "Abrir Rio Futevolei 5.0.bat").
- Jogo: http://localhost:8769/ · Hub dos editores: http://localhost:8769/docs/
- O servidor também grava os dados dos editores (`POST /api/dados/<atletas|marcas|itens|clima|partida|visual|teaser|artes|manual|musica|textos|personagens>`, `/api/golpes`, `/api/imagem`, `/api/video`).
- Portas das outras versões: 1.x 8765 · 2.0 8766 · 3.0 8767 · 4.0 8768.

## Onde fica cada coisa
- `src/data/partida5.js` — todas as regras da 5.0 (hitbox, especiais, saque, controle, campeonato, atributos…), lido por `src/v5.js`; editor: `docs/editor-partida.html`.
- `src/data/tilt.js` — trajetórias dos golpes/especiais; editor: `docs/editor-golpes.html`.
- `src/data/athletes.js`, `items.js`, `brands.js`, `weather.js`, `colagem.js`, `teaser.js` — editores atletas, itens, marcas, clima, visual, teaser.
- `src/data/artes.js` + `assets/artes/` — artes trocadas por imagem (peças dos atletas e bola na Colagem, paisagens dos CTs e bairros, fachadas, interiores, placas); catálogo e carregamento em `src/art/artes.js`; editor: `docs/editor-artes.html`.
- `src/data/personagens.js` — rig dos atletas (pontos das juntas e altura/largura de cada parte do corpo, padrão + por atleta); código em `src/art/rig.js`, aplicado no esqueleto de `src/art/brush.js` (estilos Pincel e Colagem; só visual); editor: `docs/editor-personagens.html` (aba Personagens).
- `src/match.js` (partida), `src/hud.js` (menus), `src/ui/` (seleção, configurações, jogadores, campeonato), `src/story/` (modo história), `src/render.js` (desenho), `src/input.js` (controles J1–J4).
- `styles-rio.css` + `src/ui/rioTema.js` — interface carioca por cima do estilo Colagem (calçadão, placa azul, bola no item escolhido, sol); ligada e editada em `src/data/colagem.js` → `interface` (editor: `docs/editor-visual.html` → Interface carioca). Só cor, fundo, pseudo-elemento e clip-path: nada que mude tamanho (senão o encaixe dos menus encolhe o texto).
- `styles-pordosol.css` — estilo "Pôr do Sol no Arpoador" (botões, títulos e logo; fonte Fredoka em `vendor/fonts/`) por cima da interface carioca; os fundos das telas continuam os do `styles-rio.css`. Ligado em `colagem.js` → `interface.estilo` (`porDoSol` | `calcadao` = original) e cores em `interface.porDoSol` (editor: `docs/editor-visual.html` → Interface carioca → Estilo). Ponto de restauração do visual anterior: pasta `Restauracao 5.0 - antes do Por do Sol (2026-12-09)` na raiz do repositório.
- `docs/teste-telas.html` — testa todas as telas em 3 tamanhos (rolagem, fora da tela, texto < 14 px). Rode depois de mudar menus.
- `src/data/manual.js` — textos do Manual de controles; página (ver, editar e imprimir em PDF): `docs/manual-controles.html`. PDFs em `../Manual de controles 5.0/` (gerar de novo pelo botão Imprimir ou pelo Edge headless com `?v=teclado|ps|xbox&imprimir`).
- `src/data/musica.js` + `assets/musica/` — música dos menus: abertura = música tema, toca **toda vez** que o jogo é aberto até a tela Versus aparecer (fade; sem Versus, até a partida começar); depois de uma partida, de volta aos menus, toca uma das músicas da lista `menus` (sorteada). Código em `src/music.js`; editor: `docs/editor-musica.html`.
- `src/data/textos.js` — todos os textos fixos do jogo (menus, partida, tutorial, campeonato, narração e falas do Modo História), por tela, com formatação ([b] [i] [u] [s] [sombra] [cor=] [fonte=] [colorido=a,b]); o jogo troca o original pelo editado na tela (`src/textos.js`, ligado em `main.js`; não vale para texto desenhado no canvas). Editor: `docs/editor-textos.html` (também edita as lições do Tutorial em `partida5.js`). Texto novo no código: acrescente no catálogo (ou em "Outros textos" no editor).
- `tools/build-itch.ps1` / "Gerar pacote itch.io.bat" — pacote para o itch.io.

## Dicas de teste
- O painel do navegador fica lento quando escondido: avance o jogo com `__rf.frameStep(1/60)` em vez de esperar quadros.
- Módulos em cache: recarregue com `fetch(arquivo, {cache:'reload'})`.
