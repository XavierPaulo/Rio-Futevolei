// 5.2: em que aparelho e em que versão o jogo está. Arquivo leve (não carrega nada do jogo): é lido por src/abre.js antes
// de tudo.
//   EVENTO  — Modo Evento: o endereço tem ?evento, ou é o pacote do Evento (o index.html dele liga window.SO_EVENTO: ali
//             só existe o Evento, mudar o endereço não abre outra coisa)
//   CELULAR — celular ou tablet (Android, iPhone, iPad…), mesmo pedindo "site para computador"; computador com Windows e
//             tela de toque não conta. No Modo Evento o celular é barrado (src/abre.js)
//   MOBILE  — usa os controles de toque (src/touch.js): celular, tablet ou computador usado no toque.
//             ?celular liga à força (teste) e ?celular=0 desliga — mas o =0 não vale para o bloqueio do Evento
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const NAV = typeof navigator !== 'undefined' ? navigator : {};
const UA = NAV.userAgent || '';
const toque = NAV.maxTouchPoints > 1;
const dedo = toque && typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches; // o apontador principal é o dedo

const porNome = /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini/i.test(UA) || !!(NAV.userAgentData && NAV.userAgentData.mobile);
const forcado = Q.has('celular') && Q.get('celular') !== '0';

export const EVENTO = Q.has('evento') || (typeof window !== 'undefined' && window.SO_EVENTO === true);
// iPad novo se diz "Macintosh" (Mac não tem tela de toque); Android em "site para computador" se diz "Linux"
export const CELULAR = forcado || porNome || (toque && /Macintosh/i.test(UA)) || (dedo && !/Windows|CrOS/i.test(UA));
export const MOBILE = Q.has('celular') ? forcado : porNome || dedo;
