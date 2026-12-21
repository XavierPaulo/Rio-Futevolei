// 5.2: cara ou coroa (início de cada partida e, no Campeonato, 2º e 3º sets). Saiu de campUI.js: o Modo Evento usa o
// sorteio e não tem o Campeonato. Ligado ao menu do HUD (src/hud.js) pelos ganchos extItems / extHead / extActivate;
// no jogo completo, src/ui/campUI.js acrescenta as telas dele por cima destes ganchos.
import { V5 } from '../v5.js';
import { settings } from './settings.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// moeda do cara ou coroa: face = 'cara' | 'coroa' (null = girando)
export function coinSVG(face) {
  const cara = '<circle cx="50" cy="44" r="15" fill="#a8741a"/><path d="M33 76c3-12 11-17 17-17s14 5 17 17" fill="#a8741a"/>';
  const coroa = '<path d="M28 66 L24 36 L39 50 L50 30 L61 50 L76 36 L72 66 Z" fill="#a8741a"/><rect x="27" y="68" width="46" height="7" rx="3" fill="#a8741a"/>';
  return `<svg class="coin ${face ? '' : 'spin'}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#ffd34d" stroke="#1a1622" stroke-width="4"/><circle cx="50" cy="50" r="38" fill="none" stroke="#d9a21f" stroke-width="3"/>${face === 'coroa' ? coroa : cara}</svg>`;
}

export function installSorteioUI(hud) {
  // ---------- cara ou coroa ----------
  // kind: 'match' (início) · 'set3' (sorteio do set decisivo) · 'choice' (2º set: quem perdeu o sorteio escolhe)
  // Quem ganha escolhe o saque ou o lado da quadra; quem perde escolhe o que sobrou (o lado, ou sacar / receber).
  const CQ = () => V5.caraOuCoroa || {};
  const cpuSaque = () => Math.random() < +(CQ().cpuSaque ?? 0.7);
  hud.startToss = (m, kind, onDone) => {
    // 5.0: Configurações → Ajudas → Sorteio automático: sem a tela; quem ganha é sorteado (o jogador escolhe sacar)
    if (settings.tossAuto || m.tossAuto || !m.teams.some(t => t.human)) {
      const winner = kind === 'choice' ? (m.toss ? m.toss.loser : 1) : (Math.random() < 0.5 ? 0 : 1);
      const saca = m.teams[winner].human || cpuSaque();
      if (kind !== 'choice') m.toss = { winner, loser: 1 - winner };
      onDone(saca ? winner : 1 - winner, null);
      return;
    }
    const humans = m.teams.filter(t => t.human).map(t => t.id);
    const st = hud.tossSt = { m, kind, onDone, humans, picker: humans.length ? humans[0] : 0, call: null, face: null, winner: null, cpuChoice: null,
      pick: null, side0: null, serveTeam: null, log: [] };
    if (kind === 'choice') {
      const chooser = m.toss ? m.toss.loser : 1;
      st.winner = chooser;
      if (!m.teams[chooser].human) st.cpuChoice = cpuSaque() ? 'sacar' : 'receber';
      hud.open('toss-choice');
      return;
    }
    hud.open('toss');
  };
  // lado na tela (-1 = esquerda) do lado da quadra s (-1 / 1)
  const screenOf = s => (hud.sideOnScreen ? hud.sideOnScreen(s) : s) < 0 ? -1 : 1;
  const sideName = sc => (sc < 0 ? 'o lado esquerdo' : 'o lado direito');
  const finish = () => {
    const st = hud.tossSt; hud.tossSt = null;
    if (st.kind !== 'choice') st.m.toss = { winner: st.winner, loser: 1 - st.winner };
    hud.close();
    st.onDone(st.serveTeam, st.side0);
  };
  const finishChoice = serve => {
    const st = hud.tossSt;
    st.serveTeam = serve === 'sacar' ? st.winner : 1 - st.winner;
    finish();
  };
  // time t escolhe o lado da tela sc (-1 esquerda / 1 direita)
  const chooseSide = (t, sc) => {
    const st = hud.tossSt, m = st.m;
    const s = [-1, 1].find(v => screenOf(v) === sc);
    st.side0 = t === 0 ? s : -s;
    st.log.push(`<b>${esc(tn(m, t))}</b> ficou com ${sideName(sc)}`);
  };
  // decisões da CPU em sequência; para quando é a vez de um jogador
  const nextStep = () => {
    const st = hud.tossSt, m = st.m, w = st.winner, l = 1 - w;
    if (st.pick === 'saque') {
      // quem ganhou saca; quem perdeu escolhe o lado
      st.serveTeam = w;
      if (st.side0 === null) {
        if (m.teams[l].human) { st.sideFor = l; hud.open('toss-side'); return; }
        chooseSide(l, Math.random() < 0.5 ? -1 : 1);
      }
      hud.open('toss-done'); return;
    }
    // quem ganhou escolhe o lado; quem perdeu escolhe sacar ou receber
    if (st.side0 === null) {
      if (m.teams[w].human) { st.sideFor = w; hud.open('toss-side'); return; }
      chooseSide(w, Math.random() < 0.5 ? -1 : 1);
    }
    if (st.serveTeam === null) {
      if (m.teams[l].human) { st.serveFor = l; hud.open('toss-serve'); return; }
      const saca = cpuSaque();
      st.serveTeam = saca ? l : w;
      st.log.push(`<b>${esc(tn(m, l))}</b> escolheu ${saca ? 'sacar' : 'receber'}`);
    }
    hud.open('toss-done');
  };
  const winnerPicks = pick => {
    const st = hud.tossSt, m = st.m;
    st.pick = pick;
    st.log.push(`<b>${esc(tn(m, st.winner))}</b> escolheu ${pick === 'saque' ? 'o saque' : 'o lado'}`);
    nextStep();
  };
  const flip = call => {
    const st = hud.tossSt, m = st.m;
    st.call = call;
    st.face = Math.random() < 0.5 ? 'cara' : 'coroa';
    st.winner = st.face === call ? st.picker : 1 - st.picker;
    if (!m.teams[st.winner].human) st.cpuChoice = cpuSaque() ? 'saque' : 'lado';
    hud.open('toss-show');
  };
  // ---------- telas ----------
  const tn = (m, t) => m.teams[t].name;
  const who = (m, t) => { const ps = m.teamPilots(t); return m.teams.every(x => x.human) || ps.length > 1 ? ps.map(n => 'J' + n).join(' e ') : m.teams[t].human ? 'Você' : 'CPU'; };
  hud.extHead = s => {
    const st = hud.tossSt, m = st && st.m;
    const logHTML = () => (st.log.length ? `<p class="sub">${st.log.join(' · ')}</p>` : '');
    if (s === 'toss') return `<h2>CARA OU COROA</h2><p class="sub">${esc(tn(m, 0))} × ${esc(tn(m, 1))}</p><div class="toss-coin">${coinSVG(null)}</div><p class="sub">${st.kind === 'set3' ? 'Sorteio do set decisivo · ' : ''}Quem ganhar escolhe o saque ou o lado · <b>${who(m, st.picker)}</b>, cara ou coroa?</p>`;
    if (s === 'toss-show') {
      const w = st.winner;
      return `<h2>${st.face === 'cara' ? 'CARA' : 'COROA'}!</h2><div class="toss-coin">${coinSVG(st.face)}</div>
        <p class="sub"><b>${who(m, st.picker)}</b> ${who(m, st.picker).includes(' e ') ? 'pediram' : 'pediu'} ${st.call === 'cara' ? 'cara' : 'coroa'} · <b>${esc(tn(m, w))}</b> ${m.teams[w].human ? 'ganhou! O saque ou o lado?' : `ganhou e escolheu <b>${st.cpuChoice === 'saque' ? 'o saque' : 'o lado'}</b>.`}</p>`;
    }
    if (s === 'toss-side') return `<h2>ESCOLHA O LADO</h2>${logHTML()}<p class="sub"><b>${esc(tn(m, st.sideFor))}</b> (${who(m, st.sideFor)}): de que lado da quadra vocês começam?</p>`;
    if (s === 'toss-serve') return `<h2>SACAR OU RECEBER</h2>${logHTML()}<p class="sub"><b>${esc(tn(m, st.serveFor))}</b> (${who(m, st.serveFor)}): sacar ou receber?</p>`;
    if (s === 'toss-done') return `<h2>TUDO CERTO!</h2>${logHTML()}<p class="sub"><b>${esc(tn(m, st.serveTeam))}</b> começa sacando.</p>`;
    if (s === 'toss-choice') {
      const w = st.winner;
      return `<h2>SET ${m.setNo + 2} · ESCOLHA</h2><p class="sub"><b>${esc(tn(m, w))}</b> perdeu o sorteio do 1º set e agora escolhe${m.teams[w].human ? ': sacar ou receber?' : `: <b>${st.cpuChoice === 'sacar' ? 'sacar' : 'receber'}</b>.`}</p>`;
    }
    return null;
  };

  hud.extItems = s => {
    const st = hud.tossSt;
    if (s === 'toss') return [{ id: 'toss-cara', html: 'Cara' }, { id: 'toss-coroa', html: 'Coroa' }];
    if (s === 'toss-show') {
      return st && st.m.teams[st.winner].human ? [{ id: 'toss-saque', html: 'O saque<small>começa sacando; a outra dupla escolhe o lado</small>' }, { id: 'toss-lado', html: 'O lado<small>escolhe o lado; a outra dupla escolhe sacar ou receber</small>' }]
        : [{ id: 'toss-cpu', html: 'Avançar', nav: 'next' }];
    }
    if (s === 'toss-side') return [{ id: 'toss-esq', html: 'Lado esquerdo<small>da tela</small>' }, { id: 'toss-dir', html: 'Lado direito<small>da tela</small>' }];
    if (s === 'toss-serve') return [{ id: 'toss-sv-sacar', html: 'Sacar<small>começa com a bola</small>' }, { id: 'toss-sv-receber', html: 'Receber<small>a outra dupla saca</small>' }];
    if (s === 'toss-done') return [{ id: 'toss-start', html: 'Começar!', nav: 'next' }];
    if (s === 'toss-choice') {
      return st && st.m.teams[st.winner].human ? [{ id: 'toss-sacar', html: 'Sacar<small>começa com a bola</small>' }, { id: 'toss-receber', html: 'Receber<small>a outra dupla saca</small>' }]
        : [{ id: 'toss-cstart', html: 'Começar!', nav: 'next' }];
    }
    return null;
  };

  hud.extActivate = id => {
    const st = hud.tossSt;
    if (/^toss-/.test(id) && !st) return true; // sorteio já fechado: ignora
    if (id === 'toss-cara' || id === 'toss-coroa') { flip(id === 'toss-cara' ? 'cara' : 'coroa'); return true; }
    if (id === 'toss-saque' || id === 'toss-lado') { winnerPicks(id === 'toss-saque' ? 'saque' : 'lado'); return true; }
    if (id === 'toss-cpu') { winnerPicks(st.cpuChoice || 'saque'); return true; }
    if (id === 'toss-esq' || id === 'toss-dir') { chooseSide(st.sideFor, id === 'toss-esq' ? -1 : 1); nextStep(); return true; }
    if (id === 'toss-sv-sacar' || id === 'toss-sv-receber') {
      const l = st.serveFor, saca = id === 'toss-sv-sacar';
      st.serveTeam = saca ? l : 1 - l;
      st.log.push(`<b>${esc(tn(st.m, l))}</b> escolheu ${saca ? 'sacar' : 'receber'}`);
      nextStep(); return true;
    }
    if (id === 'toss-start') { finish(); return true; }
    if (id === 'toss-sacar' || id === 'toss-receber') { finishChoice(id === 'toss-sacar' ? 'sacar' : 'receber'); return true; }
    if (id === 'toss-cstart') { finishChoice(st.cpuChoice || 'sacar'); return true; }
    if (id === 'noop') return true;
    return false;
  };
}
