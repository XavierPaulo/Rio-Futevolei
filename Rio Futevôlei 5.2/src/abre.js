// 5.2: porta de entrada do jogo (index.html). No Modo Evento, em celular ou tablet, mostra só um aviso e não carrega o
// jogo: nenhum toque, tecla, clique ou controle faz nada. Nos outros casos abre o jogo como sempre.
// Texto do aviso: src/data/evento.js → celular (editor: docs/editor-evento.html).
import EV from './data/evento.js';
import { EVENTO, CELULAR } from './aparelho.js';

const CSS = `
html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }
#sem-celular { position: fixed; inset: 0; z-index: 999; box-sizing: border-box; padding: 20px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: clamp(8px, 3vmin, 18px); text-align: center; color: #3a1f3d;
  background: linear-gradient(180deg, #ffb23e 0%, #ffd9a0 55%, #fff6ea 100%); font-family: 'Nunito', sans-serif;
  touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; pointer-events: none; }
#sem-celular h1, #sem-celular p { text-wrap: balance; }
#sem-celular h1 { margin: 0; max-width: 18em; font: 900 clamp(24px, 7vmin, 44px)/1.15 'Nunito', sans-serif; }
#sem-celular p { margin: 0; max-width: 26em; font: 700 clamp(17px, 4.6vmin, 26px)/1.35 'Nunito', sans-serif; }
#sem-celular h2 { margin: clamp(10px, 4vmin, 26px) 0 0; max-width: 22em; font: 900 clamp(18px, 5.2vmin, 32px)/1.2 'Nunito', sans-serif; text-wrap: balance; }
#sem-celular h2 + p { font-size: clamp(15px, 4vmin, 22px); }`;

function barra() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const c = EV.celular || {}, tela = document.createElement('div'); tela.id = 'sem-celular'; tela.setAttribute('role', 'alert');
  const linha = (tag, txt, lang) => { if (!txt) return; const e = document.createElement(tag); e.textContent = txt; if (lang) e.lang = lang; tela.append(e); };
  linha('h1', c.titulo || 'Este jogo não funciona no celular ainda.');
  linha('p', c.texto || 'Para jogar, abra no computador.');
  linha('h2', c.tituloIngles, 'en'); linha('p', c.textoIngles, 'en'); // o mesmo aviso em inglês, embaixo
  document.body.replaceChildren(tela);
  const nada = e => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup',
    'click', 'dblclick', 'auxclick', 'contextmenu', 'wheel', 'keydown', 'keypress', 'keyup', 'beforeinput', 'dragstart', 'selectstart',
    'gesturestart', 'gesturechange', 'gestureend']) window.addEventListener(t, nada, { capture: true, passive: false });
}

if (EVENTO && CELULAR) barra();
else {
  try { await import('./main.js'); await import('./ui/rioTema.js'); }
  catch (e) {
    const m = document.getElementById('boot-msg');
    if (m) m.textContent = 'Não foi possível abrir o jogo. Use o Chrome, o Edge ou o Firefox atualizado.';
    throw e;
  }
}
