const produtos = window.produtosXVidros;

const parametros = new URLSearchParams(window.location.search);
const idProduto = Number(parametros.get("id")) || 1;
const produto = produtos.find(item => item.id === idProduto) || produtos[0];
let fotoAtual = 0;

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function atualizarContadorCarrinho() {
    const contador = document.getElementById("contadorCarrinhoDetalhes");
    const quantidade = window.lojaXVidros.obterCarrinho()
        .reduce((total, item) => total + item.quantidade, 0);

    contador.textContent = quantidade > 99 ? "99+" : String(quantidade);
    contador.style.display = quantidade > 0 ? "inline-block" : "none";
    contador.setAttribute("aria-label", `${quantidade} item(ns) no carrinho`);
}

document.title = produto.nome + " | XVidros";
document.getElementById("caminhoProduto").textContent = produto.nome;
document.getElementById("categoriaProduto").textContent = produto.categoria;
document.getElementById("nomeProduto").textContent = produto.nome;
document.getElementById("precoProduto").textContent = formatarPreco(produto.preco) + " / m²";
document.getElementById("descricaoProduto").textContent = produto.descricao;
document.getElementById("caracteristicas").innerHTML = produto.caracteristicas.map(item =>
    `<li><i class="bi bi-check-circle-fill"></i>${item}</li>`
).join("");

function trocarFoto(indice) {
    fotoAtual = (indice + produto.imagens.length) % produto.imagens.length;
    document.getElementById("imagemPrincipal").src = produto.imagens[fotoAtual];
    document.querySelectorAll(".thumbnail").forEach((foto, i) => foto.classList.toggle("active", i === fotoAtual));
}

document.getElementById("miniaturas").innerHTML = produto.imagens.map((imagem, indice) =>
    `<img src="${imagem}" class="thumbnail ${indice === 0 ? "active" : ""}" alt="Miniatura ${indice + 1}" data-indice="${indice}">`
).join("");
document.querySelectorAll(".thumbnail").forEach(foto => {
    foto.addEventListener("click", () => trocarFoto(Number(foto.dataset.indice)));
});
trocarFoto(0);

document.getElementById("fotoAnterior").addEventListener("click", () => trocarFoto(fotoAtual - 1));
document.getElementById("proximaFoto").addEventListener("click", () => trocarFoto(fotoAtual + 1));

const campoQuantidade = document.getElementById("quantidade");
document.getElementById("diminuir").addEventListener("click", () => {
    campoQuantidade.value = Math.max(1, Number(campoQuantidade.value) - 1);
});
document.getElementById("aumentar").addEventListener("click", () => {
    campoQuantidade.value = Math.max(1, Number(campoQuantidade.value)) + 1;
});

document.getElementById("adicionarCarrinho").addEventListener("click", () => {
    const quantidade = Math.max(1, Number(campoQuantidade.value) || 1);
    window.lojaXVidros.adicionarAoCarrinho(produto.id, quantidade);
    atualizarContadorCarrinho();
    document.getElementById("mensagem").textContent = "Produto adicionado ao carrinho com sucesso!";
    document.getElementById("mensagem").className = "small mt-2 text-success";
});

document.getElementById("favorito").addEventListener("click", () => {
    const favoritado = window.lojaXVidros.alternarFavorito(produto.id);
    document.getElementById("favorito").innerHTML = favoritado
        ? '<i class="bi bi-heart-fill me-2"></i>Remover dos favoritos'
        : '<i class="bi bi-heart me-2"></i>Adicionar aos favoritos';
    document.getElementById("mensagem").textContent = favoritado
        ? "Produto adicionado aos favoritos!"
        : "Produto removido dos favoritos.";
    document.getElementById("mensagem").className = "small mt-2 text-success";
});

if (window.lojaXVidros.obterFavoritos().includes(produto.id)) {
    document.getElementById("favorito").innerHTML = '<i class="bi bi-heart-fill me-2"></i>Remover dos favoritos';
}

atualizarContadorCarrinho();
window.addEventListener("xvidros:carrinho-atualizado", atualizarContadorCarrinho);
window.addEventListener("storage", atualizarContadorCarrinho);
