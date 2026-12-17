const produtos = window.produtosXVidros;

const lista = document.getElementById("listaProdutos");
const busca = document.getElementById("busca");
const ordenar = document.getElementById("ordenar");
const precoMax = document.getElementById("precoMax");
const precoValor = document.getElementById("precoValor");
const categorias = document.getElementById("categorias");

function atualizarContadorCarrinho() {
    const contador = document.getElementById("contadorCarrinhoProdutos");
    const quantidade = window.lojaXVidros.obterCarrinho()
        .reduce((total, item) => total + item.quantidade, 0);

    contador.textContent = quantidade > 99 ? "99+" : String(quantidade);
    contador.style.display = quantidade > 0 ? "inline-block" : "none";
    contador.setAttribute("aria-label", `${quantidade} item(ns) no carrinho`);
}

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mostrarProdutos() {
    let filtrados = produtos.filter(produto => {
        const texto = produto.nome.toLowerCase().includes(busca.value.toLowerCase());
        const selecionadas = [...categorias.querySelectorAll("input:checked")].map(item => item.value);
        const categoriaOk = selecionadas.length === 0 || selecionadas.includes("Todos") || selecionadas.includes(produto.categoria);
        return texto && categoriaOk && produto.preco <= Number(precoMax.value);
    });

    if (ordenar.value === "menor") filtrados.sort((a, b) => a.preco - b.preco);
    if (ordenar.value === "maior") filtrados.sort((a, b) => b.preco - a.preco);
    if (ordenar.value === "nome") filtrados.sort((a, b) => a.nome.localeCompare(b.nome));

    const favoritos = window.lojaXVidros.obterFavoritos();
    lista.innerHTML = filtrados.map(produto => {
        const favoritado = favoritos.includes(produto.id);
        return `
        <div class="col-sm-6 col-xl-4">
            <article class="product-card">
                <div class="position-relative">
                    <a href="detalhes-produto.html?id=${produto.id}">
                        <img class="product-image" src="${produto.imagem}" alt="${produto.nome}">
                    </a>
                    <button class="heart-btn ${favoritado ? "favoritado" : ""}" type="button" onclick="favoritar(${produto.id})" aria-label="${favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"}" aria-pressed="${favoritado}">
                        <i class="bi ${favoritado ? "bi-heart-fill" : "bi-heart"}"></i>
                    </button>
                </div>
                <div class="product-info">
                    <a class="product-name" href="detalhes-produto.html?id=${produto.id}">${produto.nome}</a>
                    <p class="product-price">${formatarPreco(produto.preco)} <small>/ m²</small></p>
                    <button class="btn btn-product w-100" onclick="adicionarCarrinho(${produto.id})">
                        <i class="bi bi-cart-plus me-1"></i>Adicionar ao carrinho
                    </button>
                </div>
            </article>
        </div>`;
    }).join("");

    document.getElementById("resultado").textContent = `${filtrados.length} produto(s) encontrado(s)`;
    document.getElementById("semProdutos").classList.toggle("d-none", filtrados.length > 0);
}

function adicionarCarrinho(id) {
    window.lojaXVidros.adicionarAoCarrinho(id, 1);
    atualizarContadorCarrinho();
    alert("Produto adicionado ao carrinho!");
}

function favoritar(id) {
    const favoritado = window.lojaXVidros.alternarFavorito(id);
    mostrarProdutos();
    atualizarContadorCarrinho();
    window.addEventListener("xvidros:carrinho-atualizado", atualizarContadorCarrinho);
    window.addEventListener("storage", atualizarContadorCarrinho);
    alert(favoritado ? "Produto adicionado aos favoritos!" : "Produto removido dos favoritos.");
}

busca.addEventListener("input", mostrarProdutos);
ordenar.addEventListener("change", mostrarProdutos);
precoMax.addEventListener("input", () => {
    precoValor.textContent = formatarPreco(Number(precoMax.value));
    mostrarProdutos();
});
categorias.addEventListener("change", event => {
    if (event.target.value === "Todos" && event.target.checked) {
        categorias.querySelectorAll("input").forEach(input => input.checked = input.value === "Todos");
    } else if (event.target.value !== "Todos" && event.target.checked) {
        categorias.querySelector('input[value="Todos"]').checked = false;
    }
    mostrarProdutos();
});
document.getElementById("limparFiltros").addEventListener("click", () => {
    busca.value = "";
    ordenar.value = "relevantes";
    precoMax.value = 500;
    precoValor.textContent = "R$ 500";
    categorias.querySelectorAll("input").forEach(input => input.checked = input.value === "Todos");
    mostrarProdutos();
});
mostrarProdutos();
