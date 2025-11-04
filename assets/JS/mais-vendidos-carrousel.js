// assets/JS/mais-vendidos-carousel.js

const trackContainer = document.getElementById("mais-vendidos-track");
const navContainer = document.getElementById("mais-vendidos-nav");
const URL_DETALHE = "detalhe-produto.html?id=";
const LIMITE_PRODUTOS = 6;

// Variáveis de estado e controle
let autoplayInterval;
const INTERVALO_MS = 4000; // 4 segundos
let isUserScrolling = false; // Flag para pausar a atualização dos dots durante o scroll manual
let totalItemsRendered = 0;

// ===================================
// LÓGICA DE NAVEGAÇÃO E AUTOPLAY
// ===================================

/**
 * Encontra o índice do item que está mais próximo do centro da área visível.
 * Usado para sincronizar os pontos de navegação.
 * @param {HTMLElement} track - O container rolável (.carousel-track).
 * @returns {number} O índice do item centralizado.
 */
function getCentralItemIndex(track) {
  const cards = track.querySelectorAll("a");
  if (cards.length === 0) return 0;

  // Calcula o centro da área de visualização
  const centroVisivel = track.scrollLeft + track.offsetWidth / 2;

  let currentIndex = 0;
  let menorDiferenca = Infinity;

  // Itera para encontrar o card cujo centro está mais próximo do centro visível
  cards.forEach((card, index) => {
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const diferenca = Math.abs(cardCenter - centroVisivel);

    if (diferenca < menorDiferenca) {
      menorDiferenca = diferenca;
      currentIndex = index;
    }
  });

  return currentIndex;
}

/**
 * Atualiza o ponto de navegação (.dot) ativo com base na posição atual de rolagem.
 */
function updateNavDots() {
  if (!trackContainer || !navContainer) return;

  // Evita atualizar o dot se o usuário estiver arrastando (para melhor performance)
  if (isUserScrolling) return;

  const currentIndex = getCentralItemIndex(trackContainer);

  navContainer.querySelectorAll(".dot").forEach((dot, index) => {
    dot.classList.remove("active");
    if (index === currentIndex) {
      dot.classList.add("active");
    }
  });
}

/**
 * Rola o carrossel para um ponto específico e o centraliza na tela.
 * @param {number} index - O índice do card alvo.
 */
function scrollToDot(index) {
  const cards = trackContainer.querySelectorAll("a");
  if (index >= 0 && index < cards.length) {
    // Pausa o autoplay ao interagir manualmente
    if (autoplayInterval) clearInterval(autoplayInterval);

    // Rola o item para centralizá-lo
    cards[index].scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });

    // Atualiza o ponto ativo após a rolagem. Usamos um timeout pequeno
    // para garantir que o scroll suave tenha tempo de iniciar.
    setTimeout(updateNavDots, 300);
  }
}

/**
 * Inicializa a rolagem automática (Autoplay).
 * @param {number} totalItems - O número total de cards.
 */
function initAutoplay(totalItems) {
  if (totalItems <= 1 || !trackContainer) return;

  // Limpa qualquer intervalo anterior para evitar duplicação
  if (autoplayInterval) clearInterval(autoplayInterval);

  // Obtém a largura de rolagem do primeiro card + o gap (20px do CSS)
  const primeiroCard = trackContainer.querySelector("a");
  if (!primeiroCard) return;

  // Usamos a largura do primeiro elemento + 20px (gap definido no CSS)
  const passoDeScroll = primeiroCard.offsetWidth + 20;

  autoplayInterval = setInterval(() => {
    const track = trackContainer;
    // Compara a rolagem atual + a área visível com a largura total (com tolerância)
    const isNearEnd =
      track.scrollLeft + track.offsetWidth >= track.scrollWidth - 5;

    if (isNearEnd) {
      // Se estiver no final, reseta o scroll para o início (0)
      // Timeout para permitir que o scroll suave termine antes de resetar a posição.
      setTimeout(() => {
        track.scrollLeft = 0;
      }, 350);
    } else {
      // Rola para a próxima posição
      track.scrollLeft += passoDeScroll;
    }

    // Atualiza o ponto ativo após a rolagem automática
    setTimeout(updateNavDots, 400);
  }, INTERVALO_MS);
}

// ===================================
// FUNÇÃO DE RENDERIZAÇÃO
// ===================================
function renderizarMaisVendidos(produtos) {
  if (!trackContainer) return;

  // 1. 🔹 Ordenar por "vendidos" e limitar aos 6 primeiros
  const maisVendidos = produtos
    .sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0))
    .slice(0, LIMITE_PRODUTOS);

  if (maisVendidos.length === 0) {
    trackContainer.innerHTML = "<p>Nenhum produto encontrado.</p>";
    return;
  }

  // 2. 🔹 Gerar o HTML dos Cards e Pontos de Navegação
  let cardsHTML = "";
  let navDotsHTML = "";

  maisVendidos.forEach((produto, index) => {
    const precoFormatado = produto.preco.toFixed(2).replace(".", ",");
    const urlFinal = `${URL_DETALHE}${produto.id}&ref=home-vendidos`;

    cardsHTML += `
            <a href="${urlFinal}">
                <div class="card">
                    <img src="${produto.imagem}" alt="${produto.titulo}">
                    <h3>${produto.titulo}</h3>
                    <p>R$ ${precoFormatado}</p>
                </div>
            </a>
            `;

    const dotClass = index === 0 ? "dot active" : "dot";
    navDotsHTML += `<span class="${dotClass}" data-index="${index}"></span>`;
  });

  // 3. 🔹 Injetar o HTML no DOM
  trackContainer.innerHTML = cardsHTML;
  if (navContainer) {
    navContainer.innerHTML = navDotsHTML;
  }

  // 4. 🔹 Iniciar eventos, Autoplay e Centralização
  totalItemsRendered = maisVendidos.length;

  if (totalItemsRendered > 1) {
    // Adiciona Listener para Cliques nos Pontos
    if (navContainer) {
      navContainer.querySelectorAll(".dot").forEach((dot) => {
        dot.addEventListener("click", function () {
          const index = parseInt(this.getAttribute("data-index"));
          scrollToDot(index);
        });
      });
    }

    // Adiciona Listener para Atualizar Pontos durante a rolagem manual
    trackContainer.addEventListener("scroll", updateNavDots);

    // Pausa a atualização dos dots durante o toque/arrasto do usuário
    trackContainer.addEventListener(
      "touchstart",
      () => (isUserScrolling = true)
    );
    trackContainer.addEventListener("touchend", () => {
      isUserScrolling = false;
      updateNavDots(); // Força a atualização após o usuário soltar
    });

    // Inicia o Autoplay e garante que o primeiro item comece no centro
    setTimeout(() => {
      scrollToDot(0);
      initAutoplay(totalItemsRendered); // Centraliza o primeiro item na inicialização
    }, 500);
  }
}

// ===================================
// FUNÇÃO PRINCIPAL DE CARREGAMENTO
// ===================================
function carregarProdutosMaisVendidos() {
  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      renderizarMaisVendidos(data);
    })
    .catch((err) => {
      console.error("Erro ao carregar JSON para Mais Vendidos:", err);
      if (trackContainer) {
        trackContainer.innerHTML =
          "<p>Não foi possível carregar os produtos mais vendidos.</p>";
      }
    });
}

// Inicialização
carregarProdutosMaisVendidos();
