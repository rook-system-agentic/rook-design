/* =========================================================================
   Rook · comportamentos comuns das telas de Vendas
   Carregar antes do script da tela.

   rookGrafico(caixa, { dias, rotulo, ticket })
     dias:   [['17/09', faturamento, ticketMédio?], …]
     ticket: true desenha também a linha tracejada de ticket médio
     Escala (opcional): marcas do eixo, da maior para a menor, e minimo (base);
     eixo(v) formata as marcas; coluna é o nome do período (Dia, Mês)
     Passar o mouse (ou usar as setas do teclado) lê o valor de cada dia.

   rookAnalise(grafico, { nome: { dia | trecho: [de, até] | foco: [seletores] } })
     Liga os itens <button data-mostrar="nome"> da aba Análise ao número ou
     trecho da página de que cada um fala. Sem gráfico de linha, passe null.
   ========================================================================= */

const rookReais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');

function rookGrafico(caixa, { dias, rotulo, ticket = false, coluna = 'Dia', minimo = 0, marcas = [12000, 9000, 6000, 3000, 0], eixo = rookReais }) {
  const alturaDe = v => (v - minimo) / (marcas[0] - minimo) * M.alt;
  const M = { esq: 101, dir: 18, topo: 7, alt: 113, y: 157 };
  // O ticket (cerca de R$ 52) não cabe na escala do faturamento: usa escala
  // própria, numa faixa no alto do gráfico. O valor real aparece na leitura.
  const yTicket = t => M.topo + 15.5 - (t - 52.61) * 5;
  const mil = v => `R$ ${(v / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1 })} mil`;

  const dica = document.createElement('div');
  dica.className = 'dica'; dica.setAttribute('role', 'status');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('tabindex', '0');
  svg.setAttribute('aria-label', `${rotulo}. Use as setas para ler cada ${coluna.toLowerCase()}.`);
  caixa.append(svg, dica);
  caixa.insertAdjacentHTML('beforeend', `<div class="so-leitor"><table><caption>${rotulo}</caption>
    <tr><th>${coluna}</th><th>Faturamento aproximado</th>${ticket ? '<th>Ticket médio</th>' : ''}</tr>${dias.map(([d, v, t]) =>
      `<tr><td>${d}</td><td>${rookReais(v)}</td>${ticket ? `<td>${rookReais(t)}</td>` : ''}</tr>`).join('')}</table></div>`);

  let pts = [], atual = -1, trecho = null;
  const indice = d => dias.findIndex(x => x[0] === d);

  // Curva suave que passa pelos pontos sem inventar picos (cúbica monótona)
  function curva(p) {
    const n = p.length, m = [], s = [];
    for (let i = 0; i < n - 1; i++) s[i] = (p[i + 1].y - p[i].y) / (p[i + 1].x - p[i].x);
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]);
    let d = `M${p[0].x},${p[0].y}`;
    for (let i = 0; i < n - 1; i++) {
      const h = (p[i + 1].x - p[i].x) / 3;
      d += `C${p[i].x + h},${p[i].y + m[i] * h} ${p[i + 1].x - h},${p[i + 1].y - m[i + 1] * h} ${p[i + 1].x},${p[i + 1].y}`;
    }
    return d;
  }

  function desenhar() {
    const W = caixa.clientWidth, x1 = W - M.dir, base = M.topo + M.alt;
    if (W < 200) return;
    pts = dias.map(([d, v, t], i) => ({ d, v, t, x: M.esq + (x1 - M.esq) * i / (dias.length - 1), y: base - alturaDe(v) }));
    const passo = Math.ceil(44 / (pts[1].x - pts[0].x));   // pula datas quando não cabem
    const linha = curva(pts);
    svg.setAttribute('viewBox', `0 0 ${W} 163`);
    svg.innerHTML = `
      <defs>
        <linearGradient id="g-linha" gradientUnits="userSpaceOnUse" x1="${M.esq}" x2="${x1}" y1="0" y2="0">
          <stop stop-color="#FFB067"/><stop offset=".495" stop-color="#FF6B35"/><stop offset="1" stop-color="#FF4500"/></linearGradient>
        <linearGradient id="g-area" x1="0" x2="0" y1="${Math.min(...pts.map(p => p.y))}" y2="${base - 14}" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FF5A1F" stop-opacity=".5"/><stop offset="1" stop-color="#FF5A1F" stop-opacity="0"/></linearGradient>
      </defs>
      ${marcas.map(v => { const y = base - alturaDe(v);
        return `<line class="grade" x1="${M.esq}" x2="${x1}" y1="${y}" y2="${y}"/><text x="${M.esq - 26}" y="${y + 4}" text-anchor="end">${eixo(v)}</text>`; }).join('')}
      ${pts.map((p, i) => `<line class="grade" x1="${p.x}" x2="${p.x}" y1="${M.topo}" y2="${base}"/>` +
        (i % passo ? '' : `<text x="${p.x}" y="${M.y}" text-anchor="middle">${p.d}</text>`)).join('')}
      <rect class="trecho" y="${M.topo}" height="${M.alt}" rx="4"/>
      <path d="${linha}L${x1},${base}L${M.esq},${base}Z" fill="url(#g-area)"/>
      <path d="${linha}" fill="none" stroke="url(#g-linha)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      ${ticket ? `<path class="linha-ticket" d="${curva(pts.map(p => ({ x: p.x, y: yTicket(p.t) })))}"/>` : ''}
      <line class="mira" y1="${M.topo}" y2="${base}"/><circle class="ponto" r="6"/>
      ${ticket ? '<circle class="ponto ponto-ticket" r="5"/>' : ''}`;
    marcarTrecho(trecho);
    if (atual >= 0) ler(atual);
  }

  function ler(i) {
    atual = i;
    caixa.classList.toggle('lendo', i >= 0);
    if (i < 0) return;
    const p = pts[i], mira = svg.querySelector('.mira');
    mira.setAttribute('x1', p.x); mira.setAttribute('x2', p.x);
    const por = (sel, y) => { const c = svg.querySelector(sel); c.setAttribute('cx', p.x); c.setAttribute('cy', y); };
    por('.ponto', p.y);
    if (ticket) por('.ponto-ticket', yTicket(p.t));
    dica.innerHTML = `<b>${mil(p.v)}</b>${ticket ? `<span>Ticket médio ${rookReais(p.t)}</span>` : ''}<span>${p.d}</span>`;
    const w = dica.offsetWidth, aDireita = p.x + 14 + w <= caixa.clientWidth;
    dica.style.transform = `translate(${aDireita ? p.x + 14 : p.x - 14 - w}px, ${p.y + 12}px)`;
  }

  function marcarTrecho(t) {
    trecho = t;
    caixa.classList.toggle('com-trecho', !!t);
    if (!t || !pts.length) return;
    const a = pts[indice(t[0])].x, b = pts[indice(t[1])].x, r = svg.querySelector('.trecho');
    r.setAttribute('x', a); r.setAttribute('width', b - a);
  }

  const api = { caixa, ler, indice, marcarTrecho, aoLer: null };
  svg.addEventListener('pointermove', e => {
    const x = e.clientX - svg.getBoundingClientRect().left;
    const i = pts.reduce((m, p, k) => Math.abs(p.x - x) < Math.abs(pts[m].x - x) ? k : m, 0);
    api.aoLer?.();
    if (i !== atual) ler(i);
  });
  svg.addEventListener('pointerleave', () => ler(-1));
  svg.addEventListener('blur', () => ler(-1));
  svg.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || e.altKey) return;
    e.preventDefault();
    ler(atual < 0 ? (d > 0 ? 0 : pts.length - 1) : Math.max(0, Math.min(pts.length - 1, atual + d)));
  });
  new ResizeObserver(desenhar).observe(caixa);
  desenhar();
  return api;
}

/* Destaques da Análise: ficam até a pessoa clicar de novo ou ler o gráfico */
function rookAnalise(grafico, itens) {
  const botoes = document.querySelectorAll('[data-mostrar]');
  const focos = [...new Set(Object.values(itens).flatMap(i => i.foco ?? []))];
  let ligado = null;
  function mostrar(nome) {
    ligado = nome;
    const item = itens[nome] ?? {};
    botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mostrar === nome)));
    if (focos.length) document.querySelectorAll(focos.join()).forEach(el => el.classList.toggle('foco', !!item.foco && el.matches(item.foco.join())));
    grafico?.marcarTrecho(item.trecho ?? null);
    grafico?.ler(item.dia ? grafico.indice(item.dia) : -1);
  }
  if (grafico) grafico.aoLer = () => { if (ligado) mostrar(null); };
  botoes.forEach(b => b.addEventListener('click', () => {
    const nome = b.dataset.mostrar;
    if (nome === ligado) return mostrar(null);
    mostrar(nome);
    if (rookDrawer.sobreposto()) rookDrawer.fechar({ focus: false });
    const foco = itens[nome].foco;
    (foco ? document.querySelector(foco[0]) : grafico.caixa).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
}

/* Passar o mouse num card (seletor) destaca a barra de mesmo data-chave,
   sem mexer no que foi fixado pela Análise */
function rookPares(seletor) {
  const fixado = () => document.querySelector('[data-mostrar][aria-pressed="true"]');
  document.querySelectorAll(seletor).forEach(card => {
    const barra = document.querySelector(`:is(.colunas, .partes, .ranking) [data-chave="${card.dataset.chave}"]`);
    card.addEventListener('pointerenter', () => { if (!fixado()) barra.classList.add('foco'); });
    card.addEventListener('pointerleave', () => { if (!fixado()) barra.classList.remove('foco'); });
  });
}

/* "Explore mais" e sugestões levam a pergunta para o campo */
document.querySelectorAll('.drawer .suggestions button').forEach(b => b.addEventListener('click', () => {
  rookDrawer.mostrarAba('pergunte');
  const campo = document.querySelector('.ask textarea');
  campo.value = b.textContent.trim();
  campo.dispatchEvent(new Event('input'));
  campo.focus();
}));
