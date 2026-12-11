/* Aplica o tema salvo antes da primeira pintura. Carregar no <head>, antes do CSS. */
// Tema: escolha salva > preferência do sistema. Roda antes da pintura para não piscar.
(() => {
  let t = null;
  try { t = localStorage.getItem('rook.theme'); } catch {}
  if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
})();
