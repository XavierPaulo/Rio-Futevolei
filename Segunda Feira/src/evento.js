// 5.0 Modo Evento: ligado quando o endereço do jogo tem ?evento (dados em src/data/evento.js; editor: docs/editor-evento.html).
import EV from './data/evento.js';
import { CHARACTERS } from './art/characters.js';

export const EVENTO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('evento');
export { EV };
// atletas do evento que existem no jogo (na ordem da grade)
export const atletasEvento = () => (EV.atletas || []).filter(id => CHARACTERS[id]);
