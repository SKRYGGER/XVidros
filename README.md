# XVidros — Projeto acadêmico de desenvolvimento Web

Site demonstrativo de uma vidraçaria, desenvolvido em equipe para a disciplina de Programação Web.

## Funcionalidades
- Catálogo de seis produtos com pesquisa, filtros de categoria e preço e ordenação.
- Página de detalhes acessível pelo identificador do produto na URL.
- Carrinho acessível pela barra de navegação, com ajuste de quantidades, remoção, subtotal e integração com favoritos, armazenados localmente com `localStorage`.
- Páginas de início, sobre, contato e interface de login.

## Minha contribuição (Rafael Portes)
Catálogo de produtos, pesquisa, filtros, ordenação, página de detalhes e dados compartilhados entre as páginas. As demais áreas foram desenvolvidas em equipe.

## Tecnologias
HTML, CSS, JavaScript e Bootstrap.

## Como executar
Na raiz do repositório, execute `python -m http.server 8000` (Python instalado) e abra `http://localhost:8000/views/index.html` no navegador. O servidor local é necessário para carregar a barra de navegação via `fetch`.

## Limitações
- Login, painel administrativo e checkout são simulações locais. Não use dados pessoais, senhas ou cartões reais no protótipo.
- As imagens locais de produtos são **ilustrativas** e precisam ser revisadas/substituídas pelas fotos finais antes da entrega.
- Dependências de estilo externas (Bootstrap e ícones) requerem internet.

## Organização
- `views/`: páginas HTML
- `css/`: estilos
- `js/dados-produtos.js`: dados compartilhados do catálogo
- `js/produtos.js` e `js/detalhes-produto.js`: funcionalidades das páginas
- `components/`: navegação
- `img/`: imagens do projeto
