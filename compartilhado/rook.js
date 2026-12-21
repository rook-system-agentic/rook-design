/* =========================================================================
   Rook · comportamentos compartilhados entre as telas
   - Barra do Rook no rodapé e drawer (abrir/fechar, Esc, modo sobreposto)
   - Conversa no drawer (perguntar, responder, continuar, começar de novo)
   - Detalhes que abrem e fecham ([data-detalhe])
   - Campo de pergunta do drawer (cresce com o texto)
   - Abas do drawer
   - Seletor Caixa / Competência (data-visao), só na tela de Atenção
   - Troca de tema claro/escuro
   - Widget "Ative o seu Rook": mostra os passos ativados no protótipo
   Carregar no fim do <body>.

   Regra do Rook AI:
   - Tudo do Rook AI (leitura, sugestões, conversas) fica dentro do drawer.
   - O drawer começa SEMPRE fechado. Quem abre é a barra fixa no rodapé
     (.barra-rook, com data-drawer-open), que some enquanto ele está aberto
     e volta ao fechar (X, Esc ou clique fora, em telas menores).
   - Só os cenários do protótipo "drawer-aberto" e "drawer-resposta" abrem sozinhos.

   Respostas: cada tela pode definir, antes deste arquivo,
     window.rookRespostas = { 'Pergunta': { t: 'Resposta curta', d: 'Explicação', mais: ['Outra pergunta'] } }
   Pergunta sem resposta cadastrada mostra um aviso de protótipo.

   API: window.rookDrawer.abrir() / .fechar() / .perguntar(texto)
   ========================================================================= */

(() => {
  const root = document.documentElement;
  const app = document.querySelector('.app');
  const drawer = document.getElementById('drawer');
  const barra = document.querySelector('[data-drawer-open]');
  if (!app || !drawer || !barra) return;

  /* ----- Campo de pergunta ----- */
  const input = drawer.querySelector('.ask textarea');
  if (input) {
    const fit = () => {
      input.style.height = 'auto';
      const probe = input.value ? null : input.placeholder;
      if (probe) input.value = probe;
      input.style.height = input.scrollHeight + 'px';
      if (probe) input.value = '';
    };
    input.addEventListener('input', fit);
    addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    fit();
    drawer.addEventListener('rook:painel', fit);   // recalcula ao trocar de aba no drawer
    // Enter envia; Shift+Enter quebra linha
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); input.form.requestSubmit(); }
    });
  }

  /* ----- Abrir / fechar ----- */
  const overlay = matchMedia('(max-width: 1360px)');
  function setOpen(open, { focus = true } = {}) {
    app.classList.toggle('drawer-closed', !open);
    drawer.inert = !open;
    barra.setAttribute('aria-expanded', String(open));
    if (!focus) return;
    if (open) setTimeout(() => {
      const alvo = input && input.offsetParent ? input : drawer.querySelector('[data-drawer-close]');
      alvo?.focus({ preventScroll: true });
    }, 200);
    else barra.focus({ preventScroll: true });
  }

  const cenario = root.dataset.cenario;
  app.classList.add('no-anim');
  setOpen(cenario === 'drawer-aberto' || cenario === 'drawer-resposta', { focus: false });
  requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('no-anim')));

  // A barra é um convite para perguntar: abre na aba do campo, pronto para digitar
  barra.addEventListener('click', () => { mostrarAba('pergunte'); setOpen(true); });
  document.querySelectorAll('[data-drawer-close]').forEach(el => el.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !app.classList.contains('drawer-closed')) setOpen(false);
  });

  /* ----- Abas do drawer (opcional): botões role="tab" com id "aba-<nome>" ----- */
  const abas = [...drawer.querySelectorAll('.dw-abas [role="tab"]')];
  function mostrarAba(nome) {
    abas.forEach(t => {
      const ativa = t.id === 'aba-' + nome;
      t.setAttribute('aria-selected', String(ativa));
      t.tabIndex = ativa ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !ativa;
    });
    drawer.dispatchEvent(new Event('rook:painel'));
  }
  abas.forEach((t, i) => {
    t.addEventListener('click', () => mostrarAba(t.id.replace('aba-', '')));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const outra = abas[(i + d + abas.length) % abas.length];
      mostrarAba(outra.id.replace('aba-', '')); outra.focus();
    });
  });

  /* ----- Conversa ----- */
  const respostas = window.rookRespostas ?? {};
  const SEM_RESPOSTA = {
    t: 'Esta pergunta ainda não tem resposta no protótipo.',
    d: 'No sistema, a resposta aparece aqui, com os dados da tela que você está vendo.',
  };
  const form = input?.form;
  const painel = form?.parentElement;          // o drawer ou o painel "Pergunte ao Rook"
  const convite = input?.placeholder;
  let conversa = null;
  const cria = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };

  function iniciarConversa() {
    conversa = cria('div', 'conversa');
    conversa.setAttribute('aria-live', 'polite');
    const nova = cria('button', 'nova', 'Nova conversa');
    nova.type = 'button';
    nova.addEventListener('click', encerrarConversa);
    conversa.append(nova);
    form.before(conversa);
    painel.append(form);                       // o campo passa para o rodapé do drawer
    painel.classList.add('em-conversa');
    input.placeholder = 'Continue a conversa';
  }
  function encerrarConversa() {
    conversa.before(form);
    conversa.remove(); conversa = null;
    painel.classList.remove('em-conversa');
    input.placeholder = convite;
    input.dispatchEvent(new Event('input'));
    drawer.scrollTop = 0;
    input.focus({ preventScroll: true });
  }
  function perguntar(texto, { focus = true } = {}) {
    texto = texto.trim();
    if (!texto || !form) return;
    mostrarAba('pergunte');
    if (!conversa) iniciarConversa();
    conversa.querySelectorAll('.troca .suggestions').forEach(el => el.remove());   // só a última resposta sugere
    const r = respostas[texto] ?? SEM_RESPOSTA;
    const troca = cria('div', 'troca');
    const resposta = cria('div', 'resposta');
    const autor = cria('span', 'autor');
    autor.append(barra.querySelector('.simbolo').cloneNode(true), 'Rook');
    resposta.append(autor, cria('b', '', r.t), cria('p', '', r.d));
    troca.append(cria('p', 'pergunta', texto), resposta);
    if (r.mais) {
      const mais = cria('div', 'suggestions');
      r.mais.forEach(q => { const b = cria('button', '', q); b.type = 'button'; mais.append(b); });
      troca.append(mais);
    }
    conversa.append(troca);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    drawer.scrollTo({ top: conversa.children.length > 2 ? drawer.scrollHeight : 0, behavior: 'smooth' });
    if (focus) input.focus({ preventScroll: true });
  }

  form?.addEventListener('submit', e => { e.preventDefault(); perguntar(input.value); });
  // Sugestões, "Explore mais" e conversas recentes já fazem a pergunta
  drawer.addEventListener('click', e => {
    const sugestao = e.target.closest('.suggestions button');
    if (sugestao) return perguntar(sugestao.textContent);
    const recente = e.target.closest('.recent a');
    if (recente) { e.preventDefault(); perguntar(recente.querySelector('.q').textContent); }
    else if (e.target.closest('.recent-head a')) e.preventDefault();
  });
  if (cenario === 'drawer-resposta') perguntar(Object.keys(respostas)[0] ?? '', { focus: false });

  window.rookDrawer = {
    mostrarAba,
    perguntar,
    sobreposto: () => overlay.matches,
    abrir: opts => setOpen(true, opts),
    fechar: opts => setOpen(false, opts),
    aberto: () => !app.classList.contains('drawer-closed'),
  };
})();

/* ----- Detalhes que abrem e fecham (Home e Hoje) -----
   <div class="detalhe"><button data-detalhe>…</button><div class="colapso" inert>…</div></div> */
document.querySelectorAll('[data-detalhe]').forEach(btn => btn.addEventListener('click', () => {
  const aberto = btn.parentElement.classList.toggle('aberto');
  btn.setAttribute('aria-expanded', String(aberto));
  btn.nextElementSibling.inert = !aberto;
}));

/* ----- Tema claro / escuro ----- */
(() => {
  const root = document.documentElement;
  const btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;
  const sync = () => {
    const label = root.dataset.theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro';
    btn.setAttribute('aria-label', label); btn.title = label;
  };
  sync();
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.classList.add('theme-switching');
    root.dataset.theme = next;
    try { localStorage.setItem('rook.theme', next); } catch {}
    sync();
    clearTimeout(btn._t); btn._t = setTimeout(() => root.classList.remove('theme-switching'), 450);
  });
})();

/* ----- Seletor Caixa / Competência (só na tela de Atenção) -----
   A escolha fica em <html data-visao-atual="…">. Ao abrir a tela e a cada troca,
   dispara "rook:visao" para a tela mostrar os números daquela visão. */
(() => {
  const root = document.documentElement;
  const botoes = [...document.querySelectorAll('[data-visao] button')];
  if (!botoes.length) return;
  const KEY = 'rook.visao';
  const aplicar = v => {
    root.dataset.visaoAtual = v;
    botoes.forEach(b => b.setAttribute('aria-pressed', String(b.value === v)));
    root.dispatchEvent(new CustomEvent('rook:visao', { detail: v }));
  };
  let salvo = null; try { salvo = localStorage.getItem(KEY); } catch {}
  aplicar(botoes.some(b => b.value === salvo) ? salvo : botoes[0].value);
  botoes.forEach(b => b.addEventListener('click', () => {
    aplicar(b.value);
    try { localStorage.setItem(KEY, b.value); } catch {}
  }));
})();

/* ----- Widget "Ative o seu Rook" -----
   Começa zerado e mostra só os passos que a pessoa ativou nesta aba. A tela
   Ative o seu Rook informa o total em <html data-passos> e avisa com "rook:passos". */
(() => {
  const widget = document.querySelector('.setup');
  if (!widget) return;
  const mostrar = () => {
    let salvos = '';
    try { salvos = sessionStorage.getItem('rook.passos') || ''; } catch {}
    const n = Number(document.documentElement.dataset.passos ?? salvos.split(',').filter(Boolean).length);
    widget.querySelector('.count').textContent = `${n} de 4 concluídas`;
    widget.querySelector('.tag span').textContent = n === 4 ? 'Configuração concluída' : 'Configuração pendente';
    widget.querySelectorAll('.progress i').forEach((i, p) => i.classList.toggle('on', p < n));
  };
  addEventListener('rook:passos', mostrar);
  addEventListener('pageshow', e => { if (e.persisted) mostrar(); });   // botão Voltar do navegador
  mostrar();
})();
