# rook-design

Protótipos em HTML das telas do Figma (UX/UI) para a equipe reaproveitar no sistema Rook.

Publicado em **https://design.rook.com.br** (cada envio para a branch `main` atualiza o site em cerca de 1 minuto).

## Como organizar

```
index.html                 abre direto na Home do protótipo
telas/
  index.html               lista de telas (atualize ao criar uma tela nova)
  home/
    index.html             a tela
    assets/                imagens, ícones e fontes usados só por ela
  login/
    index.html
compartilhado/             CSS, JS e ícones usados por várias telas (opcional)
```

- Uma pasta por tela, com nome curto em minúsculas e hífen (`criar-conta`, `vendas-visao-geral`).
- Cada tela abre sozinha no navegador (`telas/<nome>/index.html`), sem precisar de instalação nem de servidor.
- Use caminhos relativos (`./assets/logo.svg`, `../../compartilhado/estilo.css`), nunca o caminho do seu computador.
- Escreva no topo de cada `index.html`, num comentário, o link do quadro no Figma que ela reproduz.

## Para a equipe reaproveitar no sistema

- Cores, fontes e espaçamentos como variáveis CSS (`--rook-orange: #FC5001;`), com os mesmos nomes do Figma.
- Interações (abrir menu, trocar aba, carregar) descritas num comentário perto do código que as faz.
- Estados importantes de cada tela: vazio, carregando, erro e com muitos dados.
- Versões para computador (1512 px) e celular (390 px).

## Regras

- **Somente dados fictícios.** Nada de nome, CNPJ, CPF, valores ou notas de clientes reais (LGPD).
- Nada de senhas, chaves ou tokens nos arquivos.
- O site tem aviso para não aparecer no Google, mas o endereço é público: trate tudo aqui como algo que qualquer pessoa com o link pode ver.
