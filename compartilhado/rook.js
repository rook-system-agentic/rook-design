/* =========================================================================
   Rook · comportamentos compartilhados entre as telas
   - Drawer (abrir/fechar, lembrar a escolha, Esc, modo sobreposto)
   - Campo de pergunta do drawer (cresce com o texto)
   - Abas do drawer
   - Seletor Caixa / Competência (data-visao), só na tela de Atenção
   - Troca de tema claro/escuro
   - Widget "Ative o seu Rook": mostra os passos ativados no protótipo
   Carregar no fim do <body>.

   Estado inicial do drawer:
   - <html data-drawer="aberto|fechado"> força o estado (não é salvo).
   - Cenário "drawer-fechado" da barra do protótipo também força fechado.
   - Sem isso, vale a última escolha da pessoa (telas largas).
   API: window.rookDrawer.abrir() / .fechar()
   ========================================================================= */

(() => {
  const root = document.documentElement;
  const app = document.querySelector('.app');
  const drawer = document.getElementById('drawer');
  const fab = document.querySelector('[data-drawer-open]');
  if (!app || !drawer || !fab) return;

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
  const KEY = 'rook.drawer';
  const store = {
    get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
    set: v => { try { localStorage.setItem(KEY, v); } catch {} },
  };
  const forcado = root.dataset.drawer || (root.dataset.cenario === 'drawer-fechado' ? 'fechado' : null);

  function setOpen(open, { focus = true } = {}) {
    app.classList.toggle('drawer-closed', !open);
    drawer.inert = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (!overlay.matches && !forcado) store.set(open ? 'open' : 'closed');
    if (!focus) return;
    if (open) setTimeout(() => {
      const alvo = input && input.offsetParent ? input : drawer.querySelector('[data-drawer-close]');
      alvo?.focus({ preventScroll: true });
    }, 200);
    else fab.focus({ preventScroll: true });
  }

  // No modo sobreposto começa fechado; senão respeita o estado forçado ou a última escolha.
  const initial = () => overlay.matches ? false
    : forcado ? forcado === 'aberto'
    : store.get() !== 'closed';
  app.classList.add('no-anim');
  setOpen(initial(), { focus: false });
  requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('no-anim')));

  overlay.addEventListener('change', () => setOpen(initial(), { focus: false }));
  fab.addEventListener('click', () => setOpen(true));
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

  window.rookDrawer = {
    mostrarAba,
    sobreposto: () => overlay.matches,
    abrir: opts => setOpen(true, opts),
    fechar: opts => setOpen(false, opts),
    aberto: () => !app.classList.contains('drawer-closed'),
  };
})();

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
