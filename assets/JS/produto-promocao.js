const produtoContainer = document.getElementById("produto-detalhe-container");
const erroContainer = document.getElementById("erro-produto");

// Seu número de WhatsApp (pode ser definido globalmente no padrao.js se preferir)
const numeroWhatsapp = "5511946797536";

// ===================================
// 1. FUNÇÃO PARA EXTRAIR O ID DA URL
// ===================================
function getProdutoIdDaUrl() {
  const params = new URLSearchParams(window.location.search);
  // Retorna o valor do parâmetro 'id'
  return parseInt(params.get("id"));
}

// ===================================
// 2. FUNÇÃO PARA RENDERIZAR O PRODUTO
// ===================================
function renderizarProdutoPromocao(produto) {
  // Esconde a mensagem de erro
  erroContainer.style.display = "none";

  // Formata os preços
  const precoAntigo = produto.precoAntigo
    ? produto.precoAntigo.toFixed(2).replace(".", ",")
    : "";
  const precoNovo = produto.preco.toFixed(2).replace(".", ",");

  // Conteúdo da mensagem que será enviada
  const mensagem = `Olá, gostaria de aproveitar a *PROMOÇÃO* do produto: ${produto.titulo} (de R$ ${precoAntigo} por R$ ${precoNovo}).`;

  // Cria o link do WhatsApp
  const linkWhatsapp = `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(
    mensagem
  )}`;

  // Monta o layout do Card (Adapte as classes CSS para o seu layout de detalhes)
  produtoContainer.innerHTML = `
        <div class="detalhe-promocao-container">
            <div class="imagem-promocao">
                <img src="${produto.imagem}" alt="${
    produto.titulo
  }" class="img-principal-promocao">
                </div>

            <div class="info-promocao">
                <h1 class="titulo-promocao">${produto.titulo}</h1>
                
                <div class="precos-promocao">
                    <p class="preco-antigo">De: R$ ${precoAntigo}</p>
                    <p class="preco-novo">Por: R$ ${precoNovo}</p>
                </div>
                
                <p class="frete-info">Frete calculado via WhatsApp</p>

                <div class="descricao-detalhada">
                    <h3>Detalhes da Oferta</h3>
                    <p>${produto.descricaoDetalhada || produto.descricao}</p>
                </div>

                <a href="${linkWhatsapp}" target="_blank" class="btn-comprar-promocao">
                    COMPRAR AGORA (WhatsApp)
                </a>
                <p class="aviso-promocao">Oferta válida por tempo limitado ou enquanto durarem os estoques!</p>
            </div>
        </div>
    `;

  produtoContainer.style.display = "flex"; // ou 'block', dependendo do seu CSS
}

// ===================================
// 3. FUNÇÃO PRINCIPAL DE CARREGAMENTO
// ===================================
function carregarProdutoPromocao() {
  const id = getProdutoIdDaUrl();

  if (!id) {
    produtoContainer.style.display = "none";
    erroContainer.style.display = "block";
    return;
  }

  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      // Procura o produto pelo ID no JSON
      const produto = data.find((p) => p.id === id);

      // Verifica se o produto existe E se ele está marcado como promoção (apenas por segurança)
      if (produto && produto.precoAntigo) {
        renderizarProdutoPromocao(produto);
      } else {
        produtoContainer.style.display = "none";
        erroContainer.style.display = "block";
      }
    })
    .catch((err) => {
      console.error("Erro ao carregar ou processar JSON:", err);
      produtoContainer.style.display = "none";
      erroContainer.innerHTML =
        "<h2>Houve um erro no carregamento da promoção.</h2>";
      erroContainer.style.display = "block";
    });
}

// Inicialização
document.addEventListener("DOMContentLoaded", carregarProdutoPromocao);
