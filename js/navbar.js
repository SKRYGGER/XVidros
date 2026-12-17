fetch("../components/navbar.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("Erro ao carregar o Navbar");
        }
        return response.text();
    })
    .then(html => {
        document.getElementById("navbar").innerHTML = html;

        // Destaca a página atual no menu
        const paginaAtual = window.location.pathname.split("/").pop() || "index.html";

        document.querySelectorAll("#navbar .nav-link").forEach(link => {
            const caminhoLink = new URL(link.href).pathname.split("/").pop();
            if (caminhoLink === paginaAtual) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });

        // Atualiza contador do carrinho
        const atualizarContadorCarrinho = () => {
            const contador = document.querySelector("#navbar .carrinho-contador");
            if (!contador) return;

            let carrinho = [];
            try {
                const dadosCarrinho = localStorage.getItem("carrinhoXVidros");
                const itensCarrinho = dadosCarrinho ? JSON.parse(dadosCarrinho) : [];
                if (Array.isArray(itensCarrinho)) carrinho = itensCarrinho;
            } catch (erro) {
                console.error("Não foi possível atualizar o contador do carrinho.", erro);
            }

            const quantidade = carrinho.reduce((total, item) => {
                const quantidadeItem = Number(item && item.quantidade);
                return total + (Number.isFinite(quantidadeItem) ? Math.max(0, quantidadeItem) : 0);
            }, 0);

            contador.textContent = quantidade > 99 ? "99+" : String(quantidade);
            contador.style.display = quantidade > 0 ? "inline-block" : "none";
            contador.setAttribute("aria-label", `${quantidade} item(ns) no carrinho`);
        };

        // Manipulação de DOM: Atualiza estado do usuário logado na Navbar
        const atualizarSessaoNavbar = () => {
            const navList = document.querySelector("#navbar .navbar-nav");
            if (!navList) return;

            const logado = JSON.parse(localStorage.getItem("xvidros_usuario_logado"));

            // Adiciona link rápido para o Painel Admin se ainda não existir
            if (!document.getElementById("nav-link-admin")) {
                const liAdmin = document.createElement("li");
                liAdmin.className = "nav-item";
                liAdmin.id = "nav-link-admin";
                liAdmin.innerHTML = `<a class="nav-link" href="admin.html"><i class="bi bi-shield-lock me-1"></i>Admin</a>`;
                navList.appendChild(liAdmin);
            }

            // Se o usuário estiver logado, substitui o link de login pelo nome + botão Sair
            if (logado) {
                const linkLogin = Array.from(navList.querySelectorAll("a")).find(
                    a => a.getAttribute("href")?.includes("login") || a.textContent.toLowerCase().includes("entrar")
                );

                const primeiroNome = logado.nome.split(" ")[0];
                const badgeUsuario = document.createElement("li");
                badgeUsuario.className = "nav-item d-flex align-items-center ms-lg-2 gap-2";
                badgeUsuario.innerHTML = `
                    <span class="nav-link fw-bold text-info mb-0">
                        <i class="bi bi-person-check-fill me-1"></i>Olá, ${primeiroNome}
                    </span>
                    <button type="button" id="btnSairNavbar" class="btn btn-sm btn-outline-danger">Sair</button>
                `;

                if (linkLogin && linkLogin.parentElement) {
                    linkLogin.parentElement.replaceWith(badgeUsuario);
                } else {
                    navList.appendChild(badgeUsuario);
                }

                document.getElementById("btnSairNavbar").addEventListener("click", () => {
                    localStorage.removeItem("xvidros_usuario_logado");
                    window.location.href = "login.html";
                });
            }
        };

        atualizarContadorCarrinho();
        atualizarSessaoNavbar();

        window.addEventListener("storage", atualizarContadorCarrinho);
        window.addEventListener("xvidros:carrinho-atualizado", atualizarContadorCarrinho);
    })
    .catch(error => {
        console.error(error);
    });