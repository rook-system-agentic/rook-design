/* =========================================================================
   Barra do protótipo · Rook
   Barra fixa no topo para o time navegar entre telas e cenários.

   COMO ADICIONAR UMA TELA
   1. Crie a pasta da tela (ex.: telas/atencao/index.html).
   2. Inclua no <head> da tela:
        <script src="../../compartilhado/barra.js"></script>
   3. Cadastre a tela em TELAS, abaixo. Sem "href" ela aparece como "Em breve".
   4. Inclua o link da tela em telas/index.html.

   MENU LATERAL
   "menu" é o texto do item do menu lateral que abre a tela. Com "href"
   preenchido, o item passa a abrir essa tela em todas as outras e fica
   marcado quando ela está aberta. Se várias telas usam o mesmo item, ele
   abre a primeira pronta; uma tela com "ativo" passa na frente quando essa
   chave está guardada na aba (sessionStorage). Item sem tela mostra o aviso
   "Em breve". Item com selo (ex.: PRO) informa o nome em data-item.

   LINKS ENTRE TELAS
   Em qualquer tela, <a href="#" data-tela="id-da-tela"> abre a tela quando ela
   estiver pronta; antes disso mostra "Em breve". Ex.: as abas de Vendas.

   CENÁRIOS
   Cada cenário vira o parâmetro ?cenario=<id> na URL. A tela lê esse valor
   em document.documentElement.dataset.cenario (definido por esta barra antes
   da pintura) e ajusta o que for preciso. O primeiro cenário é o padrão.
   Um cenário pode ter seu próprio "figma" (frame); senão vale o da tela.
   Tela que troca de cenário sem recarregar (ex.: abas do Chess) avisa com
   dispatchEvent(new CustomEvent('rook:cenario', { detail: '<id>' })).
   ========================================================================= */

const TELAS = [
  {
    grupo: 'Acesso',
    id: 'login',
    nome: 'Login',
    href: 'telas/login/index.html',
    figma: '17-18',
    cenarios: [
      { id: 'senha', nome: 'Entrar com senha', figma: '17-18' },
      { id: 'codigo', nome: 'Código por e-mail', figma: '18-4085' },
      { id: 'termos', nome: 'Termos de Uso', figma: '437-2056' },
    ],
  },
  {
    grupo: 'Acesso',
    id: 'criar-conta',
    nome: 'Criar conta',
    href: 'telas/criar-conta/index.html',
    figma: '20-4148',
    cenarios: [
      { id: 'dados', nome: '1 · Dados pessoais', figma: '20-4148' },
      { id: 'restaurante', nome: '2 · Seu restaurante', figma: '20-4363' },
      { id: 'faixa', nome: '3 · Até R$ 250 mil', figma: '27-4543' },
      { id: 'faixa-acima', nome: '3 · Acima de R$ 250 mil', figma: '27-4692' },
      { id: 'carregando', nome: 'Carregando', figma: '27-4760' },
      { id: 'plano', nome: 'Plano recomendado', figma: '27-5025' },
      { id: 'pronto', nome: 'Assinatura ativa', figma: '35-5217' },
    ],
  },
  {
    grupo: 'Visão geral',
    id: 'home',
    nome: 'Home',
    menu: 'Home',
    href: 'telas/home/index.html',
    figma: '608-2718',
    cenarios: [
      { id: 'padrao', nome: 'Padrão' },
      { id: 'drawer-aberto', nome: 'Drawer aberto', figma: '610-7890' },
    ],
  },
  {
    // Abre pelo widget "Ative o seu Rook" do menu lateral
    grupo: 'Visão geral',
    id: 'ative-seu-rook',
    nome: 'Ative o seu Rook',
    menu: 'Home',
    href: 'telas/ative-seu-rook/index.html',
    figma: '135-194',
    cenarios: [
      { id: 'inicio', nome: '0 de 4 concluídas', zera: 'rook.passos', figma: '135-194' },
      { id: 'um-concluido', nome: '1 de 4 concluídas', figma: '137-1729' },
    ],
  },
  {
    // Abre pelo menu, pela Atenção (área Hoje) e pelo card de previsão da Home
    grupo: 'Visão geral',
    id: 'hoje',
    nome: 'Hoje',
    menu: 'Hoje',
    href: 'telas/hoje/index.html',
    figma: '609-4096',
    cenarios: [
      { id: 'padrao', nome: 'Padrão' },
      { id: 'detalhe-aberto', nome: 'Detalhe aberto', figma: '609-4675' },
      { id: 'drawer-aberto', nome: 'Drawer aberto', figma: '610-6848' },
    ],
  },
  {
    grupo: 'Visão geral',
    id: 'atencao',
    nome: 'Atenção',
    href: 'telas/atencao/index.html',
    figma: '607-2495',
    cenarios: [
      { id: 'tres-problemas', nome: '3 problemas · recolhidos', figma: '607-2495' },
      { id: 'drawer-aberto', nome: 'Drawer aberto', figma: '610-7404' },
      { id: 'drawer-resposta', nome: 'Drawer com resposta', figma: '610-7670' },
      { id: 'um-problema', nome: '1 problema', figma: '456-4369' },
    ],
  },
  {
    grupo: 'Vendas',
    id: 'vendas-visao-geral',
    nome: 'Vendas · Visão Geral',
    menu: 'Vendas',
    href: 'telas/vendas-visao-geral/index.html',
    figma: '331-2065',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-por-periodo',
    nome: 'Vendas · Por período',
    menu: 'Vendas',
    href: 'telas/vendas-por-periodo/index.html',
    figma: '336-2284',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-por-turno',
    nome: 'Vendas · Por Turno',
    menu: 'Vendas',
    href: 'telas/vendas-por-turno/index.html',
    figma: '336-2910',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-media-diaria',
    nome: 'Vendas · Média Diária',
    menu: 'Vendas',
    href: 'telas/vendas-media-diaria/index.html',
    figma: '337-3549',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-tickets',
    nome: 'Vendas · Tickets',
    menu: 'Vendas',
    href: 'telas/vendas-tickets/index.html',
    figma: '337-4555',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-categorias',
    nome: 'Vendas · Categorias',
    menu: 'Vendas',
    href: 'telas/vendas-categorias/index.html',
    figma: '363-1833',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-produtos',
    nome: 'Vendas · Produtos',
    menu: 'Vendas',
    href: 'telas/vendas-produtos/index.html',
    figma: '371-2516',
  },
  {
    grupo: 'Vendas',
    id: 'vendas-projecoes',
    nome: 'Vendas · Projeções',
    menu: 'Vendas',
    href: 'telas/vendas-projecoes/index.html',
    figma: '386-3227',
  },
  {
    // Convite para ativar o recurso. Com ele ativo, o menu abre a tela seguinte.
    grupo: 'Chess',
    id: 'chess-sem-pro',
    nome: 'Chess · Sem PRO',
    menu: 'Chess',
    href: 'telas/chess-sem-pro/index.html',
    figma: '408-2623',
  },
  {
    grupo: 'Chess',
    id: 'chess',
    nome: 'Chess · Com PRO',
    menu: 'Chess',
    ativo: 'rook.chess',
    href: 'telas/chess/index.html',
    figma: '407-1906',
    cenarios: [
      { id: 'unidades', nome: 'Unidades', figma: '407-1906' },
      { id: 'fornecedores', nome: 'Fornecedores', figma: '413-3429' },
      { id: 'dre', nome: 'DRE', figma: '413-3954' },
    ],
  },
  {
    // Abre pelos ícones do topo: engrenagem, ajuda e avatar
    grupo: 'Configurações',
    id: 'configuracoes',
    nome: 'Configurações',
    href: 'telas/configuracoes/index.html',
    figma: '234-510',
    cenarios: [
      { id: 'meta-cmv', nome: 'Meta de CMV', figma: '234-510' },
      { id: 'meta-propria', nome: 'Meta de CMV · própria', figma: '239-715' },
      { id: 'dados-pessoais', nome: 'Perfil · Dados pessoais', figma: '316-665' },
      { id: 'dados-restaurante', nome: 'Perfil · Restaurante', figma: '317-1485' },
      { id: 'equipe', nome: 'Perfil · Equipe', figma: '321-2064' },
      { id: 'convidar', nome: 'Perfil · Convidar membro', figma: '322-2632' },
      { id: 'seguranca', nome: 'Perfil · Segurança', figma: '322-2706' },
      { id: 'documentos', nome: 'Perfil · Documentos', figma: '322-3179' },
      { id: 'turnos', nome: 'Turnos de Trabalho', figma: '322-3600' },
      { id: 'rook-ai-vazio', nome: 'Rook AI · sem memórias', figma: '322-4233' },
      { id: 'adicionar-memoria', nome: 'Rook AI · Adicionar memória', figma: '322-4602' },
      { id: 'rook-ai', nome: 'Rook AI · com memória', figma: '322-4664' },
      { id: 'notificacoes', nome: 'Notificações', figma: '322-5007' },
      { id: 'conta', nome: 'Conta', figma: '322-5350' },
      { id: 'ajuda', nome: 'Ajuda', figma: '323-6338' },
    ],
  },
  {
    grupo: 'Dados',
    id: 'central-de-dados',
    nome: 'Central de Dados',
    menu: 'Central de Dados',
    href: 'telas/central-de-dados/index.html',
    figma: '524-6579',
    cenarios: [
      { id: 'certificado', nome: 'Fontes · Certificado Digital', figma: '524-6579' },
      { id: 'erp', nome: 'Fontes · ERP / PDV', figma: '533-454' },
      { id: 'agente', nome: 'Fontes · Agente Rook', figma: '670-815' },
      { id: 'open-finance', nome: 'Fontes · Open Finance', figma: '670-1253' },
      { id: 'adquirentes', nome: 'Fontes · Adquirentes', figma: '670-1668' },
      { id: 'importacao', nome: 'Importação', figma: '671-1824' },
      { id: 'documentos', nome: 'Documentos', figma: '671-2373' },
      { id: 'socios', nome: 'Beneficiários · Sócios', figma: '671-2773' },
      { id: 'funcionarios', nome: 'Beneficiários · Funcionários', figma: '671-3142' },
      { id: 'fornecedores', nome: 'Beneficiários · Fornecedores', figma: '671-3712' },
      { id: 'produtos-compras', nome: 'Produtos · Compras', figma: '672-3147' },
      { id: 'produtos-vendas', nome: 'Produtos · Vendas', figma: '672-3569' },
      { id: 'normalizar', nome: 'Produtos · Normalizar', figma: '672-3965' },
      { id: 'auditoria', nome: 'Auditoria', figma: '672-4325' },
      { id: 'status', nome: 'Status', figma: '672-4670' },
    ],
  },
];

const FIGMA_ARQUIVO = 'https://www.figma.com/design/FCC3YrIUFo9eIXRxwO2MFg/Redesign-Rook-System';

/* ------------------------------------------------------------------------- */

(() => {
  const ALTURA = 62;   // 16px em cima + 30px de controles + 16px embaixo
  const KEY_OCULTA = 'rook.prototipo.oculta';
  const script = document.currentScript;
  const raiz = new URL('../', script.src);           // raiz do projeto (contém compartilhado/ e telas/)
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);

  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  // Tela atual: a que tem o href igual ao caminho aberto
  const caminho = decodeURIComponent(location.pathname);
  const atual = TELAS.find(t => t.href && caminho.endsWith('/' + t.href.replace(/index\.html$/, ''))
    || t.href && caminho.endsWith('/' + t.href));
  const cenarios = atual?.cenarios ?? [];
  let cenarioAtual = cenarios.find(c => c.id === params.get('cenario')) ?? cenarios[0];

  // Antes da pintura: expõe o cenário e reserva o espaço da barra
  if (cenarioAtual) root.dataset.cenario = cenarioAtual.id;
  let oculta = store.get(KEY_OCULTA) === '1';
  root.style.setProperty('--proto-h', oculta ? '0px' : ALTURA + 'px');
  const estiloPagina = document.createElement('style');
  estiloPagina.textContent = `
    html { scroll-padding-top: var(--proto-h, 0px); }
    body { padding-top: var(--proto-h, 0px); transition: padding-top 320ms cubic-bezier(.22,.61,.36,1); }
  `;
  document.head.appendChild(estiloPagina);

  // Sequência navegável (telas prontas × cenários) para anterior/próxima
  const sequencia = TELAS.filter(t => t.href).flatMap(t =>
    (t.cenarios?.length ? t.cenarios : [null]).map(c => ({ tela: t, cenario: c })));
  const acharPosicao = () => sequencia.findIndex(s => s.tela === atual && (s.cenario ?? null) === (cenarioAtual ?? null));
  let posicao = acharPosicao();

  const urlDe = (tela, cenario) => {
    const u = new URL(tela.href, raiz);
    if (cenario && tela.cenarios && cenario !== tela.cenarios[0]) u.searchParams.set('cenario', cenario.id);
    return u.href;
  };
  const ir = (tela, cenario) => { location.href = urlDe(tela, cenario); };
  // Cenário escolhido pelo nome: se tiver "zera", limpa esse progresso guardado na aba
  const escolher = (tela, cenario) => {
    if (cenario?.zera) try { sessionStorage.removeItem(cenario.zera); } catch {}
    ir(tela, cenario);
  };

  /* ---------------- Interface (Shadow DOM, isolada dos estilos da tela) ---------------- */
  const host = document.createElement('rook-prototipo');
  const shadow = host.attachShadow({ mode: 'open' });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const grupos = [...new Set(TELAS.map(t => t.grupo))];
  const prontas = TELAS.filter(t => t.href).length;

  shadow.innerHTML = `
  <style>
    :host { all: initial; font-family: "Montserrat", system-ui, sans-serif; }
    * { box-sizing: border-box; margin: 0; padding: 0; font: inherit; color: inherit; }
    button { background: none; border: 0; cursor: pointer; }
    :host { --ease: cubic-bezier(.22,.61,.36,1); --bg: #000000; --bg2: #1E1E1E; --bg3: #2A2A2A;
            --line: #2E2E2E; --txt: #EDEDED; --mut: #9A9A9A; --acc: #FC5001; }

    .barra {
      position: fixed; inset: 0 0 auto 0; height: ${ALTURA}px; z-index: 2147483000;
      /* 3 colunas: marca | tela + cenário (centro da tela) | ações */
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; padding: 16px 12px 16px 14px;
      background: var(--bg); border-bottom: 1px solid var(--line); color: var(--txt);
      font-size: 12px; transition: transform 320ms var(--ease);
    }
    .barra.oculta { transform: translateY(-100%); }

    .marca { display: flex; align-items: center; gap: 8px; font-weight: 600; white-space: nowrap; }
    .marca i { width: 8px; height: 8px; border-radius: 50%; background: var(--acc); box-shadow: 0 0 0 3px rgba(252,80,1,.2); }
    .marca small { font-weight: 500; color: var(--mut); }
    .sep { width: 1px; height: 20px; background: var(--line); flex-shrink: 0; }

    .btn {
      display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px;
      border-radius: 8px; color: var(--txt); white-space: nowrap;
      transition: background-color 200ms var(--ease), color 200ms var(--ease);
    }
    .btn:hover { background: var(--bg2); }
    .btn:focus-visible, .seg button:focus-visible, .item:focus-visible { outline: 2px solid var(--acc); outline-offset: 1px; }
    .btn[disabled] { opacity: .35; pointer-events: none; }
    .btn svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
    .btn.icone { width: 30px; padding: 0; justify-content: center; color: var(--mut); }
    .btn.icone:hover { color: var(--txt); }

    .seletor { font-weight: 600; background: var(--bg2); border: 1px solid var(--line); }
    .seletor:hover { background: var(--bg3); }
    .seletor .rot { color: var(--mut); font-weight: 500; }
    .seletor[aria-expanded="true"] svg.chev { transform: rotate(180deg); }
    .seletor svg.chev { transition: transform 200ms var(--ease); width: 14px; height: 14px; }

    .cen { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .cen > span { color: var(--mut); white-space: nowrap; }
    .seg { display: flex; gap: 2px; padding: 2px; background: var(--bg2); border: 1px solid var(--line); border-radius: 9px; overflow-x: auto; scrollbar-width: none; }
    .seg button { height: 24px; padding: 0 10px; border-radius: 7px; color: var(--mut); white-space: nowrap; transition: background-color 200ms var(--ease), color 200ms var(--ease); }
    .seg button:hover { color: var(--txt); }
    .seg button[aria-pressed="true"] { background: var(--bg3); color: var(--txt); font-weight: 600; }

    .nav { display: flex; align-items: center; gap: 2px; justify-self: end; }
    .centro { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .contador { color: var(--mut); min-width: 44px; text-align: center; font-variant-numeric: tabular-nums; }

    /* Painel de telas */
    .painel {
      position: fixed; top: ${ALTURA + 6}px; left: 120px; z-index: 2147483001; width: 340px; max-height: min(70vh, 560px);
      display: flex; flex-direction: column; overflow: hidden;
      background: var(--bg); border: 1px solid var(--line); border-radius: 12px; color: var(--txt); font-size: 12px;
      box-shadow: 0 16px 40px rgba(0,0,0,.45);
      opacity: 0; transform: translateY(-6px) scale(.98); transform-origin: top left; pointer-events: none;
      transition: opacity 200ms var(--ease), transform 240ms var(--ease);
    }
    .painel.aberto { opacity: 1; transform: none; pointer-events: auto; }
    .busca { padding: 10px; border-bottom: 1px solid var(--line); }
    .busca input { width: 100%; height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg2); outline: none; }
    .busca input:focus { border-color: #555; }
    .lista { overflow-y: auto; padding: 6px; scrollbar-width: thin; scrollbar-color: var(--bg3) transparent; }
    .grupo { padding: 10px 8px 4px; font-size: 10px; font-weight: 600; letter-spacing: .8px; text-transform: uppercase; color: var(--mut); }
    .item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px; border-radius: 8px; text-align: left; transition: background-color 160ms var(--ease); }
    .item:hover { background: var(--bg2); }
    .item .nome { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .item.atual { background: var(--bg2); }
    .item.atual .nome { font-weight: 600; }
    .item.sub { padding-left: 26px; color: var(--mut); }
    .item.sub:hover, .item.sub.atual { color: var(--txt); }
    .item.breve { cursor: default; color: var(--mut); }
    .item.breve:hover { background: none; }
    .tag { font-size: 10px; padding: 2px 6px; border-radius: 5px; background: var(--bg3); color: var(--mut); white-space: nowrap; }
    .tag.ok { background: rgba(79,163,107,.16); color: #6CD48A; }
    .ponto { width: 6px; height: 6px; border-radius: 50%; background: var(--acc); flex-shrink: 0; }
    .vazio { padding: 16px 8px; color: var(--mut); text-align: center; }
    .rodape { padding: 8px 12px; border-top: 1px solid var(--line); color: var(--mut); font-size: 11px; display: flex; justify-content: space-between; }
    kbd { font: inherit; font-size: 10px; padding: 1px 5px; border: 1px solid var(--line); border-radius: 4px; background: var(--bg2); }

    /* Aba para reexibir a barra */
    .aba {
      position: fixed; top: 0; left: 50%; z-index: 2147483000;
      display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 12px;
      background: var(--bg); border: 1px solid var(--line); border-top: 0; border-radius: 0 0 10px 10px;
      color: var(--txt); font-size: 11px; font-weight: 600;
      transform: translate(-50%, -100%); transition: transform 320ms var(--ease);
    }
    .aba.visivel { transform: translate(-50%, 0); transition-delay: 120ms; }
    .aba svg { width: 12px; height: 12px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; }

    .toast {
      position: fixed; top: ${ALTURA + 10}px; left: 50%; transform: translate(-50%, -6px); z-index: 2147483002;
      background: var(--bg3); color: var(--txt); font-size: 12px; padding: 8px 12px; border-radius: 8px;
      opacity: 0; pointer-events: none; transition: opacity 200ms var(--ease), transform 200ms var(--ease);
    }
    .toast.on { opacity: 1; transform: translate(-50%, 0); }

    @media (max-width: 900px) { .marca small, .cen > span, .contador { display: none; } }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: 0ms !important; } }
  </style>

  <div class="barra${oculta ? ' oculta' : ''}" role="toolbar" aria-label="Navegação do protótipo">
    <div class="marca"><i></i>Protótipo <small>Rook</small></div>

    <div class="centro">

    <button class="btn seletor" type="button" aria-haspopup="dialog" aria-expanded="false" data-abrir-painel>
      <span class="rot">Tela</span>${esc(atual?.nome ?? 'Fora do índice')}
      <svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
    </button>

    ${cenarios.length > 1 ? `
    <div class="cen">
      <span>Cenário</span>
      <div class="seg" role="group" aria-label="Cenário">
        ${cenarios.map(c => `<button type="button" data-cenario="${esc(c.id)}" aria-pressed="${c === cenarioAtual}">${esc(c.nome)}</button>`).join('')}
      </div>
    </div>` : ''}
    </div>

    <div class="nav">
      <button class="btn icone" type="button" data-anterior aria-label="Anterior (Alt + ←)" title="Anterior (Alt + ←)" ${posicao <= 0 ? 'disabled' : ''}>
        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <span class="contador">${posicao >= 0 ? posicao + 1 : '–'} / ${sequencia.length}</span>
      <button class="btn icone" type="button" data-proxima aria-label="Próxima (Alt + →)" title="Próxima (Alt + →)" ${posicao < 0 || posicao >= sequencia.length - 1 ? 'disabled' : ''}>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
      </button>
      <span class="sep" style="margin:0 6px"></span>
      ${(cenarioAtual?.figma ?? atual?.figma) ? `
      <a class="btn" href="${FIGMA_ARQUIVO}?node-id=${esc(cenarioAtual?.figma ?? atual.figma)}" target="_blank" rel="noopener" title="Abrir esta tela no Figma">
        <svg viewBox="0 0 24 24"><path d="M9 3h6a3 3 0 0 1 0 6H9a3 3 0 0 1 0-6Z"/><path d="M9 9h6a3 3 0 0 1 0 6H9"/><path d="M9 15a3 3 0 1 0 3 3v-9"/><circle cx="15" cy="12" r="3"/></svg>Figma
      </a>` : ''}
      <button class="btn" type="button" data-copiar title="Copiar link desta tela e cenário">
        <svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>Copiar link
      </button>
      <button class="btn icone" type="button" data-ocultar aria-label="Ocultar barra (Alt + B)" title="Ocultar barra (Alt + B)">
        <svg viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>
      </button>
    </div>
  </div>

  <div class="painel" role="dialog" aria-label="Telas do protótipo">
    <div class="busca"><input type="search" placeholder="Buscar tela ou cenário…" aria-label="Buscar tela ou cenário"></div>
    <div class="lista"></div>
    <div class="rodape"><span>${prontas} de ${TELAS.length} telas prontas</span><span><kbd>Alt</kbd> + <kbd>←</kbd> <kbd>→</kbd></span></div>
  </div>

  <button class="aba${oculta ? ' visivel' : ''}" type="button" data-mostrar aria-label="Mostrar barra do protótipo (Alt + B)">
    <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>Telas
  </button>
  <div class="toast" role="status"></div>
  `;

  const $ = s => shadow.querySelector(s);
  const barra = $('.barra'), painel = $('.painel'), lista = $('.lista'), busca = $('.busca input'),
        seletor = $('[data-abrir-painel]'), aba = $('.aba'), toast = $('.toast');

  /* ---------------- Lista de telas ---------------- */
  function renderLista(filtro = '') {
    const f = filtro.trim().toLowerCase();
    const casa = s => s.toLowerCase().includes(f);
    let html = '';
    for (const g of grupos) {
      const itens = TELAS.filter(t => t.grupo === g).filter(t =>
        !f || casa(t.nome) || (t.cenarios ?? []).some(c => casa(c.nome)));
      if (!itens.length) continue;
      html += `<div class="grupo">${esc(g)}</div>`;
      for (const t of itens) {
        const pronta = !!t.href, eAtual = t === atual;
        html += `<button type="button" class="item${eAtual ? ' atual' : ''}${pronta ? '' : ' breve'}" ${pronta ? `data-ir="${esc(t.id)}"` : 'aria-disabled="true" tabindex="-1"'}>
          ${eAtual ? '<span class="ponto"></span>' : ''}<span class="nome">${esc(t.nome)}</span>
          <span class="tag${pronta ? ' ok' : ''}">${pronta ? 'Pronta' : 'Em breve'}</span></button>`;
        for (const c of (pronta ? (t.cenarios ?? []) : [])) {
          if (f && !casa(c.nome) && !casa(t.nome)) continue;
          const cAtual = eAtual && c === cenarioAtual;
          html += `<button type="button" class="item sub${cAtual ? ' atual' : ''}" data-ir="${esc(t.id)}" data-c="${esc(c.id)}">
            <span class="nome">${esc(c.nome)}</span></button>`;
        }
      }
    }
    lista.innerHTML = html || '<div class="vazio">Nenhuma tela encontrada</div>';
  }

  function abrirPainel(abrir) {
    painel.classList.toggle('aberto', abrir);
    seletor.setAttribute('aria-expanded', String(abrir));
    if (abrir) {
      const r = seletor.getBoundingClientRect();
      painel.style.left = Math.max(8, Math.min(r.left, innerWidth - 348)) + 'px';
      busca.value = ''; renderLista(); setTimeout(() => busca.focus(), 50);
    }
  }

  function setOculta(v) {
    oculta = v;
    barra.classList.toggle('oculta', v);
    aba.classList.toggle('visivel', v);
    root.style.setProperty('--proto-h', v ? '0px' : ALTURA + 'px');
    store.set(KEY_OCULTA, v ? '1' : '0');
    if (v) abrirPainel(false);
  }

  function aviso(txt) {
    toast.textContent = txt; toast.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 1600);
  }

  /* ---------------- Eventos ---------------- */
  seletor.addEventListener('click', () => abrirPainel(!painel.classList.contains('aberto')));
  busca.addEventListener('input', () => renderLista(busca.value));
  busca.addEventListener('keydown', e => {
    if (e.key === 'Enter') lista.querySelector('[data-ir]')?.click();
    if (e.key === 'ArrowDown') { e.preventDefault(); lista.querySelector('[data-ir]')?.focus(); }
  });
  lista.addEventListener('keydown', e => {
    const itens = [...lista.querySelectorAll('[data-ir]')], i = itens.indexOf(shadow.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); itens[Math.min(i + 1, itens.length - 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); i <= 0 ? busca.focus() : itens[i - 1].focus(); }
  });
  lista.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]'); if (!b) return;
    const t = TELAS.find(x => x.id === b.dataset.ir);
    escolher(t, t.cenarios?.find(c => c.id === b.dataset.c));
  });
  shadow.querySelectorAll('[data-cenario]').forEach(b => b.addEventListener('click', () =>
    escolher(atual, cenarios.find(c => c.id === b.dataset.cenario))));
  // A tela trocou de cenário sem recarregar: acompanha na barra e na URL
  addEventListener('rook:cenario', e => {
    const c = cenarios.find(x => x.id === e.detail);
    if (!c || c === cenarioAtual) return;
    cenarioAtual = c; posicao = acharPosicao();
    root.dataset.cenario = c.id;
    shadow.querySelectorAll('[data-cenario]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cenario === c.id)));
    $('.contador').textContent = `${posicao + 1} / ${sequencia.length}`;
    $('[data-anterior]').disabled = posicao <= 0;
    $('[data-proxima]').disabled = posicao >= sequencia.length - 1;
    mostrarCenario();
    const figma = $('.nav a'); if (figma) figma.href = `${FIGMA_ARQUIVO}?node-id=${c.figma ?? atual.figma}`;
    try { history.replaceState(null, '', urlDe(atual, c)); } catch {}
  });
  // Muitos cenários: rola a lista até o que está aberto
  const mostrarCenario = () => {
    const seg = $('.seg'), b = seg?.querySelector('[aria-pressed="true"]');
    if (b) seg.scrollLeft = b.offsetLeft - seg.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2;
  };
  const passo = d => { const s = sequencia[posicao + d]; if (s) ir(s.tela, s.cenario); };
  $('[data-anterior]').addEventListener('click', () => passo(-1));
  $('[data-proxima]').addEventListener('click', () => passo(1));
  $('[data-ocultar]').addEventListener('click', () => setOculta(true));
  aba.addEventListener('click', () => setOculta(false));
  $('[data-copiar]').addEventListener('click', async () => {
    const link = atual ? urlDe(atual, cenarioAtual) : location.href;
    try { await navigator.clipboard.writeText(link); aviso('Link copiado'); }
    catch { prompt('Copie o link:', link); }
  });

  document.addEventListener('click', e => { if (!e.composedPath().includes(host)) abrirPainel(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && painel.classList.contains('aberto')) { abrirPainel(false); seletor.focus(); return; }
    if (!e.altKey) return;
    if (e.code === 'ArrowLeft') { e.preventDefault(); passo(-1); }
    if (e.code === 'ArrowRight') { e.preventDefault(); passo(1); }
    if (e.code === 'KeyB') { e.preventDefault(); setOculta(!oculta); }
  });

  /* ---------------- Menu lateral: liga cada item à sua tela ---------------- */
  const guardado = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  function ligarMenu() {
    document.querySelectorAll('.aside .nav a').forEach(a => {
      const item = a.dataset.item ?? a.textContent.trim();
      const telas = TELAS.filter(t => t.menu === item && t.href);
      const tela = telas.find(t => t.ativo && guardado(t.ativo)) ?? telas[0];
      if (tela) a.href = urlDe(tela);
      else a.addEventListener('click', e => { e.preventDefault(); aviso(`${item}: em breve`); });
      if (atual?.menu === item) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    // Opções ainda não desenhadas: <button data-em-breve> (ou data-em-breve="nome no aviso")
    document.querySelectorAll('[data-em-breve]').forEach(el =>
      el.addEventListener('click', () => aviso(`${el.dataset.emBreve || el.textContent.trim()}: em breve`)));
    // Links entre telas: <a data-tela="id-da-tela">
    document.querySelectorAll('a[data-tela]').forEach(a => {
      const tela = TELAS.find(t => t.id === a.dataset.tela);
      if (tela?.href) a.href = urlDe(tela);
      else a.addEventListener('click', e => { e.preventDefault(); aviso(`${tela?.nome ?? a.textContent.trim()}: em breve`); });
      if (tela && tela === atual) a.setAttribute('aria-current', 'page');
    });
  }

  const montar = () => { document.body.prepend(host); ligarMenu(); mostrarCenario(); };
  document.body ? montar() : document.addEventListener('DOMContentLoaded', montar);
})();
