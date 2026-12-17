const produtos = window.produtosXVidros;
const listaCarrinho = document.getElementById("listaCarrinho");
const listaFavoritos = document.getElementById("listaFavoritos");

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderizarCarrinho() {
    const carrinho = window.lojaXVidros.obterCarrinho();
    const favoritos = window.lojaXVidros.obterFavoritos();
    const itens = carrinho.map(item => ({
        ...item,
        produto: produtos.find(produto => produto.id === item.id)
    }));

    listaCarrinho.innerHTML = itens.map(({ id, quantidade, produto }) => {
        if (!produto) {
            return `<article class="cart-item">
                <div class="cart-item-info">
                    <h2 class="h6 fw-bold">Produto indisponível</h2>
                    <p class="text-secondary mb-0">Este produto não está mais no catálogo.</p>
                </div>
                <button class="cart-action remove" type="button" data-acao="remover" data-id="${id}">
                    <i class="bi bi-trash me-1"></i>Remover
                </button>
            </article>`;
        }

        const favoritado = favoritos.includes(id);
        return `<article class="cart-item">
            <a href="detalhes-produto.html?id=${produto.id}" aria-label="Ver ${produto.nome}">
                <img class="cart-item-image" src="${produto.imagem}" alt="${produto.nome}">
            </a>
            <div class="cart-item-info">
                <a class="cart-item-name" href="detalhes-produto.html?id=${produto.id}">${produto.nome}</a>
                <div class="cart-item-category">${produto.categoria}</div>
                <div class="cart-item-unit-price">${formatarPreco(produto.preco)} / m²</div>
                <div class="cart-item-actions">
                    <div class="quantity-control" aria-label="Quantidade">
                        <button type="button" data-acao="diminuir" data-id="${id}" aria-label="Diminuir quantidade de ${produto.nome}">
                            <i class="bi bi-dash"></i>
                        </button>
                        <input type="number" min="1" step="1" value="${quantidade}" data-acao="quantidade" data-id="${id}" aria-label="Quantidade de ${produto.nome}">
                        <button type="button" data-acao="aumentar" data-id="${id}" aria-label="Aumentar quantidade de ${produto.nome}">
                            <i class="bi bi-plus"></i>
                        </button>
                    </div>
                    <button class="cart-action ${favoritado ? "is-favorite" : ""}" type="button" data-acao="favorito" data-id="${id}" aria-pressed="${favoritado}">
                        <i class="bi ${favoritado ? "bi-heart-fill" : "bi-heart"} me-1"></i>
                        ${favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                    </button>
                    <button class="cart-action remove" type="button" data-acao="remover" data-id="${id}">
                        <i class="bi bi-trash me-1"></i>Remover
                    </button>
                </div>
            </div>
            <strong class="cart-item-price">${formatarPreco(produto.preco * quantidade)}</strong>
        </article>`;
    }).join("");

    const quantidadeTotal = itens.reduce((total, item) => total + item.quantidade, 0);
    const subtotal = itens.reduce((total, item) =>
        total + (item.produto ? item.produto.preco * item.quantidade : 0), 0);

    document.getElementById("quantidadeResumo").textContent =
        `${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`;
    document.getElementById("subtotalCarrinho").textContent = formatarPreco(subtotal);
    document.getElementById("totalCarrinho").textContent = formatarPreco(subtotal);
    document.getElementById("carrinhoVazio").classList.toggle("d-none", itens.length > 0);

    renderizarFavoritos(favoritos);
}

function renderizarFavoritos(favoritos) {
    const produtosFavoritos = favoritos
        .map(id => produtos.find(produto => produto.id === id))
        .filter(Boolean);

    document.getElementById("favoritosVazios").classList.toggle("d-none", produtosFavoritos.length > 0);
    listaFavoritos.innerHTML = produtosFavoritos.map(produto => `
        <div class="col-sm-6 col-lg-3">
            <article class="favorite-card">
                <a href="detalhes-produto.html?id=${produto.id}">
                    <img src="${produto.imagem}" alt="${produto.nome}">
                </a>
                <div class="favorite-card-body">
                    <a class="favorite-card-name" href="detalhes-produto.html?id=${produto.id}">${produto.nome}</a>
                    <p class="favorite-card-price">${formatarPreco(produto.preco)} / m²</p>
                    <div class="d-grid gap-2">
                        <button class="btn btn-sm btn-cart-primary" type="button" data-acao="adicionar" data-id="${produto.id}">
                            <i class="bi bi-cart-plus me-1"></i>Adicionar ao carrinho
                        </button>
                        <button class="cart-action" type="button" data-acao="favorito" data-id="${produto.id}">
                            <i class="bi bi-heart-fill me-1"></i>Remover dos favoritos
                        </button>
                    </div>
                </div>
            </article>
        </div>`).join("");
}

function processarAcao(evento) {
    const controle = evento.target.closest("[data-acao]");
    if (!controle) return;

    const id = Number(controle.dataset.id);
    const acao = controle.dataset.acao;

    if (acao === "diminuir" || acao === "aumentar") {
        const quantidadeAtual = window.lojaXVidros.obterCarrinho()
            .find(item => item.id === id)?.quantidade || 1;
        window.lojaXVidros.definirQuantidade(id, quantidadeAtual + (acao === "aumentar" ? 1 : -1));
    } else if (acao === "remover") {
        window.lojaXVidros.removerDoCarrinho(id);
    } else if (acao === "favorito") {
        window.lojaXVidros.alternarFavorito(id);
        renderizarCarrinho();
    } else if (acao === "adicionar") {
        window.lojaXVidros.adicionarAoCarrinho(id, 1);
        renderizarCarrinho();
    }
}

listaCarrinho.addEventListener("click", processarAcao);
listaFavoritos.addEventListener("click", processarAcao);
listaCarrinho.addEventListener("change", evento => {
    const campo = evento.target.closest('[data-acao="quantidade"]');
    if (!campo) return;

    window.lojaXVidros.definirQuantidade(Number(campo.dataset.id), campo.value);
});
window.addEventListener("xvidros:carrinho-atualizado", renderizarCarrinho);
window.addEventListener("xvidros:favoritos-atualizados", renderizarCarrinho);
window.addEventListener("storage", renderizarCarrinho);

renderizarCarrinho();
