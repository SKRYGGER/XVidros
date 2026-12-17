(function () {
    const chaveCarrinho = "carrinhoXVidros";
    const chaveFavoritos = "favoritosXVidros";

    function lerLista(chave) {
        const valor = localStorage.getItem(chave);
        if (!valor) return [];

        try {
            const lista = JSON.parse(valor);
            return Array.isArray(lista) ? lista : [];
        } catch (erro) {
            console.error(`Não foi possível ler ${chave} do armazenamento local.`, erro);
            return [];
        }
    }

    function obterCarrinho() {
        return lerLista(chaveCarrinho)
            .filter(item => item && Number.isInteger(Number(item.id)) && Number(item.id) > 0)
            .map(item => ({
                id: Number(item.id),
                quantidade: Math.max(1, Math.floor(Number(item.quantidade) || 1))
            }));
    }

    function salvarCarrinho(carrinho) {
        localStorage.setItem(chaveCarrinho, JSON.stringify(carrinho));
        window.dispatchEvent(new Event("xvidros:carrinho-atualizado"));
    }

    function obterFavoritos() {
        return [...new Set(lerLista(chaveFavoritos)
            .map(Number)
            .filter(id => Number.isInteger(id) && id > 0))];
    }

    function salvarFavoritos(favoritos) {
        localStorage.setItem(chaveFavoritos, JSON.stringify([...new Set(favoritos)]));
        window.dispatchEvent(new Event("xvidros:favoritos-atualizados"));
    }

    function adicionarAoCarrinho(id, quantidade) {
        const carrinho = obterCarrinho();
        const item = carrinho.find(produto => produto.id === Number(id));

        if (item) item.quantidade += quantidade;
        else carrinho.push({ id: Number(id), quantidade });

        salvarCarrinho(carrinho);
    }

    function definirQuantidade(id, quantidade) {
        const carrinho = obterCarrinho();
        const item = carrinho.find(produto => produto.id === Number(id));
        if (!item) return;

        item.quantidade = Math.max(1, Math.floor(Number(quantidade) || 1));
        salvarCarrinho(carrinho);
    }

    function removerDoCarrinho(id) {
        salvarCarrinho(obterCarrinho().filter(item => item.id !== Number(id)));
    }

    function alternarFavorito(id) {
        const favoritos = obterFavoritos();
        const indice = favoritos.indexOf(Number(id));
        const favoritado = indice === -1;

        if (favoritado) favoritos.push(Number(id));
        else favoritos.splice(indice, 1);

        salvarFavoritos(favoritos);
        return favoritado;
    }

    window.lojaXVidros = {
        obterCarrinho,
        salvarCarrinho,
        obterFavoritos,
        salvarFavoritos,
        adicionarAoCarrinho,
        definirQuantidade,
        removerDoCarrinho,
        alternarFavorito
    };
})();
