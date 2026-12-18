// ===== DADOS DO EVENTO: troque aqui e gere as artes de novo (na pasta fonte: node gerar.mjs) =====
// Enquanto um campo estiver com o texto padrão, ele aparece com contorno tracejado rosa nas artes (para não esquecer).
window.EVENTO = {
  local: 'Praia da Urca',            // ex.: nome do lugar
  endereco: '',                      // sem endereço de rua: a Praia da Urca basta (não aparece nas artes)
  horario: '8h da manhã',            // ex.: das 10h às 18h
  arroba: '@chapa.rio.futevolei',    // o @ do jogo no Instagram
};
const PADRAO = { local: 'LOCAL DO EVENTO', endereco: 'ENDEREÇO', horario: 'HORÁRIO', arroba: '@PERFIL' };

// ===== peças comuns a todas as artes (fundo, grão, marcas) =====
document.addEventListener('DOMContentLoaded', () => {
  const p = document.querySelector('.p');
  const st = p.classList.contains('st');
  if (st) { document.documentElement.classList.add('st'); document.body.classList.add('st'); }
  // fundo
  const fundo = `<div class="cheio ceu"></div><div class="raios"></div><div class="brilho"></div><div class="urca"></div>
    <div class="cheio tinta"></div><div class="cheio topo"></div><div class="cheio vinheta"></div>
    <svg class="cheio grao" width="1080" height="${st ? 1920 : 1350}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
  if (!p.hasAttribute('data-sem-fundo')) p.insertAdjacentHTML('afterbegin', fundo);
  // marcas (mesma ordem do cartaz)
  if (!p.hasAttribute('data-sem-marcas')) {
    const k = st ? 1.25 : 1;
    p.insertAdjacentHTML('beforeend', `<div class="marcas">
      <img src="../assets/logo-chapa-jogo.png" style="height:${120 * k}px" alt="Chapa Rio Futevôlei">
      <img src="../assets/inter-claro.png" style="height:${100 * k}px" alt="Desafio Inter CTs">
      <img src="../assets/ftvup-claro.png" style="height:${112 * k}px" alt="Futevôlei UP">
      <img src="../assets/cordel-claro.png" style="height:${104 * k}px" alt="Cordel e Carranca"></div>`);
  }
  // campos do evento
  for (const el of document.querySelectorAll('[data-campo]')) {
    const c = el.dataset.campo, v = EVENTO[c] ?? '';
    el.textContent = v;
    if (v === PADRAO[c]) el.classList.add('troque');
  }
});
