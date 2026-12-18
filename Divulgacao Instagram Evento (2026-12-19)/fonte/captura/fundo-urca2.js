// roda dentro do jogo (Modo Evento): partida de fundo na Urca 2 e esconde HUD e menus para a foto do cenário
for (let i = 0; i < 400 && !window.__rf; i++) await new Promise(r => setTimeout(r, 100));
await new Promise(r => setTimeout(r, 3000));
const rf = window.__rf;
rf.newMatch('demo', [['giulia', 'tom'], ['zefa', 'nando']], {}, { arena: 'urca2', noToss: true });
await new Promise(r => setTimeout(r, 2500));
for (const el of document.querySelectorAll('body > *:not(canvas)')) if (!el.querySelector('canvas')) el.style.visibility = 'hidden';
for (const el of document.querySelectorAll('canvas')) el.style.visibility = 'visible';
const esconde = () => { const r = rf.view && rf.view.root; if (r) for (const c of r.children) c.visible = false; };
setInterval(esconde, 5); esconde();
await new Promise(r => setTimeout(r, 1500));
return 'ok ' + rf.mode + ' ' + document.querySelectorAll('canvas').length;
