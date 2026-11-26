// Carrossel
const slides = document.querySelectorAll(".carrossel .slide");
const indicadores = document.querySelectorAll(".indicador");
const anterior = document.getElementById("anterior");
const proximo = document.getElementById("proximo");

let slideAtual = 0;
let intervalo;

function mostrarSlide(numero) {
    slideAtual = (numero + slides.length) % slides.length;

    slides.forEach((slide, indice) => {
        slide.classList.toggle("ativo", indice === slideAtual);
    });

    indicadores.forEach((indicador, indice) => {
        indicador.classList.toggle("ativo", indice === slideAtual);
    });
}

function reiniciarIntervalo() {
    clearInterval(intervalo);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        intervalo = setInterval(() => {
            mostrarSlide(slideAtual + 1);
        }, 6000);
    }
}

if (slides.length > 0 && anterior && proximo) {
    anterior.addEventListener("click", () => {
        mostrarSlide(slideAtual - 1);
        reiniciarIntervalo();
    });

    proximo.addEventListener("click", () => {
        mostrarSlide(slideAtual + 1);
        reiniciarIntervalo();
    });

    indicadores.forEach((indicador, indice) => {
        indicador.addEventListener("click", () => {
            mostrarSlide(indice);
            reiniciarIntervalo();
        });
    });

    mostrarSlide(0);
    reiniciarIntervalo();
}

// Formatar preço
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Escolher imagem
function escolherImagem(produto) {
    const categoria = (produto.categoria || "").toLowerCase();

    if (categoria.includes("blazer")) {
        return "/images/blazer.jpg";
    }

    if (categoria.includes("camisa")) {
        return "/images/camisa_social.jpg";
    }

    return "/images/polo.jpg";
}

// Carregar produtos
async function carregarProdutos() {
    const lista = document.getElementById("lista-produtos");

    if (!lista) return;

    try {
        const resposta = await fetch("/produtos");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar produtos.");
        }

        const produtos = await resposta.json();

        lista.innerHTML = "";

        if (produtos.length === 0) {
            lista.innerHTML = "<p>Nenhum produto disponível.</p>";
            return;
        }

        produtos.forEach(produto => {
            const card = document.createElement("div");
            card.classList.add("produto-card");

            const imagem = document.createElement("img");
            imagem.src = escolherImagem(produto);
            imagem.alt = produto.nome;

            const info = document.createElement("div");
            info.classList.add("produto-info");

            const nome = document.createElement("h3");
            nome.textContent = produto.nome;

            const descricao = document.createElement("p");
            descricao.textContent =
                produto.descricao || "Peça da coleção SmartClothes";

            const preco = document.createElement("div");
            preco.classList.add("produto-preco");
            preco.textContent = formatarPreco(produto.preco);

            const botao = document.createElement("button");
            botao.textContent = "Adicionar à sacola";
            botao.classList.add("botao-sacola");
            botao.type = "button";

            botao.addEventListener("click", async () => {
                botao.disabled = true;

                try {
                    const respostaCarrinho = await fetch("/itens-carrinho");

                    if (!respostaCarrinho.ok) {
                        throw new Error("Erro ao consultar sacola.");
                    }

                    const itens = await respostaCarrinho.json();

                    const itemExistente = itens.find(item =>
                        Number(item.id_carrinho) === 1 &&
                        Number(item.id_produto) === Number(produto.id_produto)
                    );

                    let resposta;

                    if (itemExistente) {
                        resposta = await fetch(
                            "/itens-carrinho/" + itemExistente.id_item_carrinho,
                            {
                                method: "PUT",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    quantidade: Number(itemExistente.quantidade) + 1,
                                    preco_unitario: Number(produto.preco)
                                })
                            }
                        );
                    } else {
                        resposta = await fetch("/itens-carrinho", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                id_carrinho: 1,
                                id_produto: produto.id_produto,
                                quantidade: 1,
                                preco_unitario: Number(produto.preco)
                            })
                        });
                    }

                    if (!resposta.ok) {
                        throw new Error("Erro ao adicionar produto.");
                    }

                    alert(produto.nome + " adicionado à sacola!");

                } catch (erro) {
                    console.error(erro);
                    alert("Não foi possível adicionar o produto.");
                } finally {
                    botao.disabled = false;
                }
            });

            info.appendChild(nome);
            info.appendChild(descricao);
            info.appendChild(preco);
            info.appendChild(botao);

            card.appendChild(imagem);
            card.appendChild(info);

            lista.appendChild(card);
        });

    } catch (erro) {
        console.error(erro);
        lista.innerHTML = "<p>Não foi possível carregar os produtos.</p>";
    }
}

// Perfil
const clienteLogado = sessionStorage.getItem("cliente");
const linkPerfil = document.getElementById("link-perfil");

if (clienteLogado && linkPerfil) {
    linkPerfil.innerHTML = `
        <svg width="25" height="25" viewBox="0 0 24 24"
             fill="none" stroke="currentColor"
             stroke-width="1.7" stroke-linecap="round"
             stroke-linejoin="round">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M4 21v-2a8 8 0 0 1 16 0v2"></path>
        </svg>
    `;

    linkPerfil.href = "#";
    linkPerfil.title = "Sair da conta";
    linkPerfil.setAttribute("aria-label", "Sair da conta");

    linkPerfil.addEventListener("click", (evento) => {
        evento.preventDefault();

        if (confirm("Deseja sair da sua conta?")) {
            sessionStorage.removeItem("cliente");
            window.location.reload();
        }
    });
}

// Iniciar página
carregarProdutos();