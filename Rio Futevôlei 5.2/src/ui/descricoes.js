// 5.0: popup discreto à esquerda dos menus com a descrição breve da opção em foco (src/hud.js → render).
// Os textos ficam no catálogo de textos (src/data/textos.js → Menus → "Descrições das opções (popup à esquerda)")
// e são editados no editor de textos (docs/editor-textos.html): o jogo troca o original pelo editado na tela.
// Chave: "tela:id" (só naquela tela) ou "id" (em qualquer tela). Ids com prefixo (ex.: "item:agua") usam "item:".
// Sem descrição aqui, o popup mostra a explicação curta da própria opção (o texto pequeno), se houver.
import { EVENTO } from '../aparelho.js';

// (5.2: o que está entre <completo> e </completo> sai do pacote do Modo Evento)
export const DESCRICOES = {
  // menu inicial
  // <completo>
  'title:play': 'Escolha o modo: uma partida rápida (Exibição), um torneio com premiação (Campeonato) ou a saga da Giulia (História).',
  'title:athletes': 'Crie o seu próprio atleta ou conheça os atletas da Colagem.',
  // </completo>
  'title:tutorial': 'Aulas com o Treinador Moacir: golpes, pulo, carrinho e especiais, passo a passo.',
  'title:settings': 'Controles de cada jogador, visual, câmera e ajudas da partida.',
  // jogar
  'play:exh': 'Uma partida rápida contra a CPU ou entre amigos, com pontos, arena e clima à sua escolha.',
  // <completo>
  'play:camp': 'Mata-mata de 8 duplas com as regras oficiais do futevôlei e premiação no fim.',
  'play:story': 'A Giulia percorre os bairros do Rio, treina, compra itens e enfrenta desafios até virar Rainha da Areia.',
  // </completo>
  // atletas
  creators: 'Monte um atleta com nome, visual e atributos. Ele aparece na grade de seleção.',
  'visual-cast': 'Conheça cada atleta da Colagem: altura, estilo e personalidade.',
  'visual-ideias': 'Ideias de novos atletas com a mesma identidade visual.',
  'visual-exh': 'Liga o visual Colagem e abre direto o Modo Exibição.',
  'visual:art': 'Muda a arte do jogo inteiro. O fundo do menu já mostra o estilo escolhido.',
  // <completo>
  // história
  'story-new': 'Começa uma história nova numa vaga de jogo salvo.',
  'story-load': 'Continua uma história salva de onde você parou.',
  'story-new:players': '1 jogador: você é a Giulia e a Zefa fica com a CPU. 2 jogadores: o 2º controla a Zefa.',
  'story-new:difficulty': 'Deixa os adversários e os desafios da história mais fáceis ou mais difíceis.',
  'story-new:slot': 'Onde o jogo fica salvo. Se a vaga já tiver um jogo, ele será apagado.',
  'story-go': 'Começa a história com estas escolhas.',
  'load:': 'Carrega este jogo salvo.',
  // </completo>
  // exibição
  exhPoints: 'Quantos pontos para vencer. É preciso abrir 2 pontos de vantagem.',
  exhArena: 'O CT onde a partida acontece. Cada bairro tem a sua paisagem.', // @completo
  cpuLevel: 'Quanto maior o nível, mais rápida e certeira é a CPU. Vale para todas as CPUs da partida.',
  'exh-more': 'Clima, formato dos times, controle, nível de cada CPU, sorteio e consumíveis.',
  'exh:go': 'Vai para a escolha dos atletas.',
  exhWeather: 'Cada clima muda a bola e os atletas. Aleatório sorteia o clima a cada partida.',
  teamSize: 'Quantos atletas em cada time: 1 contra 1, duplas ou trincas.',
  control1: 'A dupla toda: você controla o atleta mais perto da bola. Só o meu atleta: o parceiro fica com a CPU.',
  control2: 'A dupla toda: você controla o atleta mais perto da bola. Só o meu atleta: o parceiro fica com a CPU.',
  cpuPerAthlete: 'Igual para todos: um nível só para as CPUs. Um por atleta: você ajusta cada CPU na seleção.',
  exhToss: 'Automático sorteia quem saca. Cara ou coroa: quem ganha escolhe o saque ou o lado.',
  exhPausa: 'De quantos em quantos pontos, somando as duas duplas, vem a pausa técnica com a troca de lado.', // 5.2
  items: 'Escolha quais consumíveis podem ser usados na pausa técnica.',
  'item:': 'Liga ou desliga este consumível nas pausas técnicas.',
  'items-all': 'Libera todos os consumíveis.',
  'items-none': 'Partida sem pausas técnicas: nenhum consumível liberado.',
  'setup-match': 'Segue para pontos, arena e clima.',
  'setup-items': 'Segue para os consumíveis.',
  'setup:go': 'Vai para a escolha dos atletas.',
  // pausa técnica e troca de lado
  'tpick:': 'Este atleta consome o item agora, na pausa técnica.',
  'tpick:none': 'Não consome nada agora e guarda para a próxima pausa.',
  'tw-next': 'Confirma a escolha deste atleta e segue.',
  'sp-next': 'Confirma os especiais deste atleta e segue.',
  'use:': 'Usa este consumível.',
  'who:': 'O atleta que vai consumir o item.',
  // criar jogador
  'edit:': 'Edita este jogador criado.',
  // configurações
  'set-controls': 'O controle de cada jogador, o tipo de botões e a calibração.',
  'set-visual': 'Estilo artístico, ângulo e movimento da câmera.',
  'set-audio': 'Volume do ambiente, da música e dos efeitos.', // 5.2
  'aud-ambiente': 'Som do clima, ambiente da praia e burburinho do público.',
  'aud-musica': 'Música de abertura, dos menus e as outras músicas do jogo.',
  'aud-efeitos': 'Sons da partida e dos menus: golpes, rede, carrinho, apitos, ponto e especiais.',
  'set-help': 'Ajudas visuais, legenda dos golpes, hitbox, sorteio automático e diagnóstico da CPU.',
  'set-controls:players': 'Abre a tela Jogadores: cada jogador (J1 a J4) entra com o seu controle ou com o teclado.',
  'set-padstyle': 'Mostra os botões no padrão Xbox ou PlayStation, para cada controle.',
  calibrate: 'Para controles de outras marcas: aperte cada botão quando pedir e o jogo aprende o mapa.',
  'pst': 'Muda os ícones e os nomes dos botões mostrados no jogo para este jogador.',
  'set-visual:art': 'Muda a arte do jogo inteiro: Pincel, Cartoon ou Colagem.',
  camera: 'Seguindo a bola: a câmera acompanha o lance. Fixa: a quadra inteira, parada.',
  fundoPausa: 'Na pausa técnica, um filtro creme levinho cobre a arena para destacar o menu. As duplas, as cadeiras e o guarda-sol ficam de fora. 0% = sem filtro.', // 5.2
  assists: 'Mostra o arco da trajetória e o alvo no chão. Também liga e desliga durante a partida.',
  legend: 'Mostra os golpes possíveis no toque atual.',
  hitbox: 'Mostra a área de contato do golpe: pé, tronco e cabeça.',
  tossAuto: 'Pula a tela de cara ou coroa: quem saca é sorteado.',
  cpuDebug: 'Mostra o que cada CPU está fazendo e os quadros por segundo. Para testes.',
  // pausa e fim de jogo
  resume: 'Volta para a partida.',
  'skip-step': 'Pula a lição atual do tutorial.',
  controls: 'Os botões e as dicas da partida.',
  tips: 'Dicas para jogar melhor.',
  'pause:settings': 'Controles, visual, câmera e ajudas, sem sair da partida.',
  'pause:quit': 'Sai da partida e volta ao menu inicial.',
  // <completo>
  'tempo:': 'Usa o tempo técnico da dupla: cada atleta escolhe um consumível.',
  'camp-wo:': 'Desiste da partida: conta como derrota no placar máximo.',
  'pause:camp-home': 'Sai para o início. A partida recomeça quando você voltar.',
  // </completo>
  again: 'Joga de novo com os mesmos atletas e regras.',
  'over:quit': 'Volta ao menu inicial.',
  // <completo>
  // campeonato
  'camp-continue': 'Continua o campeonato salvo de onde parou.',
  'camp:camp-podium': 'Mostra o pódio do último campeonato.',
  'camp-new': 'Escolha a dificuldade, os pontos e a sua dupla para um campeonato novo.',
  'camp-trophies': 'Os seus troféus e o dinheiro da carteira.',
  'camp-rules': 'Como funciona o campeonato oficial.',
  'camp-more': 'Dificuldade das duplas da CPU, nível, pontos do set e duplas dos jogadores.',
  'camp-ath-go': 'Vai para a escolha dos atletas da sua dupla.',
  cdupla: 'Jogadores na mesma dupla jogam juntos.',
  cdiff: 'Quanto mais difícil, mais fortes as duplas da CPU.',
  cmode: 'Escada: a CPU fica mais forte a cada chave. Aleatório: o nível de cada dupla é sorteado.',
  cpts: 'Pontos de cada set. 18 é o oficial; a final e as trocas de lado acompanham.',
  'camp-start': 'Abandona o campeonato atual e começa outro.',
  'camp-play': 'Joga a sua próxima partida.',
  'camp-watch': 'Assista às partidas só da CPU desta chave.',
  'camp-adv': 'Avança a chave. As partidas não assistidas são simuladas.',
  'camp-table:camp-home': 'Sai do campeonato. Ele fica salvo.',
  'camp-deposit': 'Leva o dinheiro da carteira para um jogo salvo do Modo História.',
  'dep:': 'Deposita o dinheiro neste jogo salvo.',
  'watch:': 'Assiste a esta partida. Start resume o resto pelo placar.',
  // </completo>
  // sorteio
  'toss-saque': 'Começa sacando. A outra dupla escolhe o lado.',
  'toss-lado': 'Escolhe o lado. A outra dupla escolhe sacar ou receber.',
  // navegação (todas as telas)
  back: 'Volta para a tela anterior.',
  'nav:next': 'Segue para o próximo passo.',
  'nav:pronto': 'Confirma as escolhas e segue.',
};

// 5.2 Modo Evento: Jogar abre direto a Exibição (não há outro modo)
if (EVENTO) DESCRICOES['title:play'] = 'Uma partida rápida de duplas, contra a CPU ou entre amigos.';

// descrição da opção it na tela s (texto puro) ou ''
export function descricaoDe(s, it) {
  if (!it) return '';
  const id = String(it.id || '');
  const D = DESCRICOES;
  const pre = id.includes(':') ? id.slice(0, id.indexOf(':') + 1) : null;
  const num = id.match(/^([a-z]+)\d$/i); // ex.: pst1, ctrl2, cdupla3
  const tries = [s + ':' + id, id, pre && s + ':' + pre, pre, num && num[1]];
  for (const k of tries) if (k && D[k]) return D[k];
  if (it.nav === 'next') return /Pronto|Começar|Jogar/.test(it.html || '') ? D['nav:pronto'] : D['nav:next'];
  if (it.nav === 'back') return D.back;
  if (it.tip) return it.tip;
  // sem descrição própria: o texto pequeno da opção
  const m = String(it.html || it.label || '').match(/<small>([\s\S]*?)<\/small>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
}
