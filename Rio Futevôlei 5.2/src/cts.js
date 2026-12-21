// 5.2: o que a partida usa dos CTs — os atletas da CPU, as duplas de cada CT (público no fundo) e as arenas. Saiu de
// src/story/data.js para o Modo Evento não precisar carregar o Modo História. No jogo completo, story/data.js acrescenta
// os bairros (registraBairros) e reexporta tudo daqui.
import { CHARACTERS } from './art/characters.js';
import { buildCharacter } from './art/custom.js';
import ATH from './data/athletes.js';

// ---------- atletas dos CTs ----------
function npc(id, recipe) {
  const ch = buildCharacter({ id, wrist: 'none', face: 'none', headwear: 'none', hatColor: '#1d1a2b', topStyle: 'regata', shortsStyle: 'lisa', ...recipe });
  ch.custom = false; ch.npc = true;
  CHARACTERS[id] = ch;
  return ch;
}
// todos os atletas da história (Rei e Rainha, CTs, Niterói): src/data/athletes.js
for (const [id, a] of Object.entries(ATH.athletes)) npc(id, { ...a, special: a.attack });
export const TEAMS = ATH.teams;

// ---------- CTs e campeonatos ----------
// rounds: as chaves (adversários e fração da faixa de nível da dificuldade) · prize: R$ por chave
export const CT = {
  urca: {
    name: 'CT da Urca', coach: 'treinador',
    rounds: [
      { name: '1ª chave', team: TEAMS.urca1, f: 0, prize: 40 },
      { name: '2ª chave', team: TEAMS.urca2, f: 0.15, prize: 60 },
      { name: 'Final', team: TEAMS.urca3, f: 0.3, prize: 100 },
    ],
  },
};
export const HOOD_ORDER = ['urca', 'copacabana', 'barra', 'leme', 'ipanema', 'botafogo', 'leblon', 'saoConrado', 'recreio', 'jacarepagua', 'flamengo', 'ilha'];
// dupla de cada CT (Rio Futevôlei e desafios; na Urca, a dupla da final do campeonato)
export const CT_DUOS = { urca: TEAMS.urca3, ...Object.fromEntries(HOOD_ORDER.filter(h => h !== 'urca').map(h => [h, TEAMS[h]])) };

// ---------- arenas ----------
// 5.0: arenas que não são bairros do Modo História (só a partida; paisagem em src/scene/copacabana.js)
//   urca2 — "Urca 2": a Urca vista do mar, com o Cassino da Urca, o Morro da Urca e o Pão de Açúcar (Modo Evento)
export const ARENAS_EXTRAS = {
  urca2: { name: 'Urca', ct: 'CT da Urca', apelido: 'Urca 2', desc: 'vista do mar, com o Cassino da Urca' },
};
const BAIRROS = {}; // os do Modo História (vazio no Modo Evento)
export const registraBairros = h => Object.assign(BAIRROS, h);
// nome e CT de uma arena (bairro ou arena extra)
export const arenaInfo = id => BAIRROS[id] || ARENAS_EXTRAS[id] || BAIRROS.copacabana || ARENAS_EXTRAS.urca2;
