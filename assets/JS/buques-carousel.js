// assets/JS/buques-carousel.js

(function () {
  // Estas variáveis agora são LOCAIS para esta função
  const trackContainer = document.getElementById("buques-track");
  const navContainer = document.getElementById("buques-nav");
  const URL_DETALHE = "detalhe-produto.html?id=";
  const LIMITE_PRODUTOS = 6;

  // ===================================
  // VARIÁVEIS DE ESTADO E AUTOPLAY (REUTILIZADAS)
  // ===================================
  let autoplayInterval;
  const INTERVALO_MS = 4000;
  let isUserScrolling = false;
  let totalItemsRendered = 0;

  // ===================================
  // LÓGICA DE NAVEGAÇÃO E AUTOPLAY
  // ===================================

  // FUNÇÃO AUXILIAR: Encontra o índice do item centralizado
  function getCentralItemIndex(track) {
    const cards = track.querySelectorAll("a");
    if (cards.length === 0) return 0;

    const centroVisivel = track.scrollLeft + track.offsetWidth / 2;

    let currentIndex = 0;
    let menorDiferenca = Infinity;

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

  // FUNÇÃO PRINCIPAL: Atualiza a classe 'active' dos pontos
  function updateNavDots() {
    if (!trackContainer || !navContainer) return;

    if (isUserScrolling) return;

    const currentIndex = getCentralItemIndex(trackContainer);

    navContainer.querySelectorAll(".dot").forEach((dot, index) => {
      dot.classList.remove("active");
      if (index === currentIndex) {
        dot.classList.add("active");
      }
    });
  }

  // FUNÇÃO DE EVENTO: Rola o carrossel para um ponto específico
  function scrollToDot(index) {
    const cards = trackContainer.querySelectorAll("a");
    if (index >= 0 && index < cards.length) {
      if (autoplayInterval) clearInterval(autoplayInterval);

      cards[index].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });

      setTimeout(updateNavDots, 300);
    }
  }

  // FUNÇÃO DE AUTOPLAY (Adaptada)
  function initAutoplay(totalItems) {
    if (totalItems <= 1 || !trackContainer) return;

    if (autoplayInterval) clearInterval(autoplayInterval);

    const primeiroCard = trackContainer.querySelector("a");
    if (!primeiroCard) return;

    const passoDeScroll = primeiroCard.offsetWidth + 20;

    autoplayInterval = setInterval(() => {
      const track = trackContainer;
      const isNearEnd =
        track.scrollLeft + track.offsetWidth >= track.scrollWidth - 5;

      if (isNearEnd) {
        setTimeout(() => {
          track.scrollLeft = 0;
        }, 350);
      } else {
        track.scrollLeft += passoDeScroll;
      }

      setTimeout(updateNavDots, 400);
    }, INTERVALO_MS);
  }

  // ===================================
  // FUNÇÃO DE RENDERIZAÇÃO (COM FILTRO BUQUÊ)
  // ===================================
  function renderizarBuquesDestaque(produtos) {
    if (!trackContainer) return;

    // 1. 🔹 FILTRO CORRIGIDO: Inclui 'buque' sem acento e 'buquê' com acento
    const buques = produtos
      .filter(
        (p) =>
          p.tipo &&
          (p.tipo.toLowerCase() === "buquê" || p.tipo.toLowerCase() === "buque")
      )
      .slice(0, LIMITE_PRODUTOS);

    // O console.log que adicionamos para debug
    console.log("Buquês encontrados para destaque:", buques.length, buques);

    if (buques.length === 0) {
      trackContainer.innerHTML =
        "<p>Nenhum buquê de destaque encontrado. Verifique o JSON.</p>";
      return;
    }

    // 2. 🔹 Gerar o HTML dos Cards e Pontos de Navegação
    let cardsHTML = "";
    let navDotsHTML = "";

    buques.forEach((produto, index) => {
      const precoFormatado = produto.preco.toFixed(2).replace(".", ",");
      const urlFinal = `${URL_DETALHE}${produto.id}&ref=home-buques`;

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
    totalItemsRendered = buques.length;

    if (totalItemsRendered > 1) {
      // Listeners para Cliques e Scroll (Navegação)
      if (navContainer) {
        navContainer.querySelectorAll(".dot").forEach((dot) => {
          dot.addEventListener("click", function () {
            const index = parseInt(this.getAttribute("data-index"));
            scrollToDot(index);
          });
        });
      }

      trackContainer.addEventListener("scroll", updateNavDots);
      trackContainer.addEventListener(
        "touchstart",
        () => (isUserScrolling = true)
      );
      trackContainer.addEventListener("touchend", () => {
        isUserScrolling = false;
        updateNavDots();
      });

      // Inicia o Autoplay
      setTimeout(() => {
        initAutoplay(totalItemsRendered);
        scrollToDot(0); // Centraliza o primeiro item na inicialização
      }, 500);
    }
  }

  // ===================================
  // FUNÇÃO PRINCIPAL DE CARREGAMENTO
  // ===================================
  function carregarBuques() {
    fetch("./assets/JSON/produtos.json")
      .then((res) => res.json())
      .then((data) => {
        renderizarBuquesDestaque(data);
      })
      .catch((err) => {
        console.error("Erro ao carregar JSON para Buquês:", err);
        if (trackContainer) {
          trackContainer.innerHTML =
            "<p>Não foi possível carregar os buquês de destaque.</p>";
        }
      });
  }

  // Inicialização
  carregarBuques();
})(); // Fim da função IIFE
