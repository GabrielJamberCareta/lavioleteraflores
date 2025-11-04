// assets/JS/tipos-flores-carousel.js

(function () {
  // 🛑 ATENÇÃO: Os IDs devem ser os definidos no HTML
  const container = document
    .getElementById("tipos-flores-track")
    .closest(".custom-carousel");
  const track = document.getElementById("tipos-flores-track");
  const navContainer = document.getElementById("tipos-flores-nav");

  // Constantes de navegação
  const URL_LISTAGEM = "listagem-tipo.html?tipo=";
  const URL_IMAGENS_TIPO = "./src/flores/tipos-de-flores/";

  // Variáveis de estado do Carrossel (para a lógica de transform)
  let cards = []; // Array que será populado após o JSON
  let dots = []; // Array que será populado após a renderização
  let currentIndex = 0;
  let autoSlideInterval;

  // ===================================
  // LÓGICA DE CARROSSEL BASEADA EM TRANSFORM
  // ===================================

  function updateCarousel(index) {
    if (cards.length === 0) return;

    currentIndex = index;
    if (currentIndex < 0) currentIndex = cards.length - 1;
    if (currentIndex >= cards.length) currentIndex = 0;

    const primeiroCardDiv = cards[0].querySelector(".custom-card");
    if (!primeiroCardDiv) return;

    // 1. Definição do Passo de Rolagem
    const cardLarguraVisivel = primeiroCardDiv.offsetWidth; // Deve ser 240px
    const gapTotalEntreCards = 20; // 10px de margin-right do anterior + 10px de margin-left do próximo
    const passoDeRolagemFinal = cardLarguraVisivel + gapTotalEntreCards; // 240 + 20 = 260px

    // 2. Cálculo do Offset para Centralizar
    const containerWidth = container.offsetWidth;
    const offset = containerWidth / 2 - cardLarguraVisivel / 2; // Usa a largura visível (240px)

    // 3. Aplica a tradução
    track.style.transform = `translateX(${
      -currentIndex * passoDeRolagemFinal + offset
    }px)`;

    // 4. Aplica Destaque (Adicionado na Correção 1)
    cards.forEach((cardLink, i) => {
      // 'cardLink' é o elemento <a>
      const customCardDiv = cardLink.querySelector(".custom-card"); // Busca o DIV filho
      if (customCardDiv) {
        customCardDiv.classList.toggle("active", i === currentIndex);
      }
    });

    // 5. Atualiza Dots
    dots.forEach((dot, i) =>
      dot.classList.toggle("active", i === currentIndex)
    );
  }

  // 👉 Lógica de Arrastar/Swipe
  let startX = 0;
  let isDragging = false;

  function startDrag(e) {
    isDragging = true;
    startX = e.pageX || (e.touches && e.touches[0].pageX);
  }

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;

    const endX = e.pageX || (e.changedTouches && e.changedTouches[0].pageX);
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
      // Tolerância de 50 pixels para ser considerado swipe
      if (diff > 0) {
        // Swipe para a esquerda (próximo slide)
        currentIndex++;
      } else {
        // Swipe para a direita (slide anterior)
        currentIndex--;
      }
      updateCarousel(currentIndex);
      resetAutoSlide();
    }
  }

  // 👉 Auto slide (adaptado)
  function startAutoSlide() {
    if (cards.length <= 1) return;
    autoSlideInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % cards.length;
      updateCarousel(currentIndex);
    }, 4000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  /**
   * Extrai os tipos únicos, encontra a imagem do primeiro produto de cada tipo
   * e gera os cards.
   * @param {Array<Object>} produtos - O array de produtos do JSON.
   */
  function renderizarTiposDeFlores(produtos) {
    if (!track) return;

    // Mapa para armazenar: { tipo_normalizado: { nomeExibicao: string, imagemUrl: string } }
    const tiposEncontrados = new Map();

    // 1. 🔹 Extrair Tipos Únicos e a Imagem Representativa
    produtos.forEach((produto) => {
      // Verifica se o produto tem tipo e imagem
      if (produto.tipo && typeof produto.tipo === "string" && produto.imagem) {
        // Normaliza (remove acentos) e converte para minúsculas para a chave do mapa
        let tipoNormalizado = produto.tipo
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");

        // Se o tipo ainda não foi registrado, salve-o com a imagem deste produto
        if (!tiposEncontrados.has(tipoNormalizado)) {
          // Capitaliza o nome para exibição (ex: "orquidea" -> "Orquidea")
          const nomeExibicao =
            tipoNormalizado.charAt(0).toUpperCase() + tipoNormalizado.slice(1);

          tiposEncontrados.set(tipoNormalizado, {
            nomeExibicao: nomeExibicao,
            imagemUrl: produto.imagem, // <--- USANDO A IMAGEM DO PRODUTO
          });
        }
      }
    });

    const tiposArray = Array.from(tiposEncontrados.entries());

    if (tiposArray.length === 0) {
      track.innerHTML = "<p>Nenhum tipo de flor encontrado no catálogo.</p>";
      return;
    }

    // 2. 🔹 Gerar o HTML dos Cards e Pontos
    let cardsHTML = "";
    let navDotsHTML = "";

    tiposArray.forEach(([tipoNormalizado, dadosTipo], index) => {
      // Link de detalhe para listar os produtos desse tipo
      const urlFinal = `${URL_LISTAGEM}${tipoNormalizado}`;

      cardsHTML += `
            <a href="${urlFinal}">
                <div class="custom-card">
                    <img src="${dadosTipo.imagemUrl}" alt="${dadosTipo.nomeExibicao}">
                    <h3>${dadosTipo.nomeExibicao}</h3>
                </div>
            </a>
        `;

      const dotClass = index === 0 ? "dot active" : "dot";
      navDotsHTML += `<span class="${dotClass}" data-index="${index}"></span>`;
    });

    // 3. 🔹 Injetar o HTML no DOM
    track.innerHTML = cardsHTML;
    if (navContainer) {
      navContainer.innerHTML = navDotsHTML;
    }

    // 4. 🔹 Inicializar o Carrossel (Mantendo o restante da lógica de inicialização)

    // Popula os arrays globais para o carrossel usar
    cards = Array.from(track.querySelectorAll("a"));
    dots = Array.from(navContainer.querySelectorAll(".dot"));

    // Adiciona Listeners (Dots, Swipe, AutoSlide, etc.)
    // ... (Manter o restante do código da inicialização do carrossel: listeners e start) ...
    // Se precisar de ajuda para recolocar, me avise.

    if (cards.length > 0) {
      // Adiciona Listeners de Navegação (Dots)
      dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
          currentIndex = index;
          updateCarousel(currentIndex);
          resetAutoSlide();
        });
      });

      // Adiciona Listeners de Arrastar/Swipe
      track.addEventListener("mousedown", startDrag);
      track.addEventListener("touchstart", startDrag);
      document.addEventListener("mouseup", endDrag);
      document.addEventListener("touchend", endDrag);

      // Inicia o carrossel
      updateCarousel(0);
      startAutoSlide();
    }
  }

  // ===================================
  // FUNÇÃO PRINCIPAL DE CARREGAMENTO
  // ===================================
  function carregarTiposDeFlores() {
    fetch("./assets/JSON/produtos.json")
      .then((res) => res.json())
      .then((data) => {
        renderizarTiposDeFlores(data);
      })
      .catch((err) => {
        console.error("Erro ao carregar JSON para Tipos de Flores:", err);
        if (track) {
          track.innerHTML =
            "<p>Não foi possível carregar os tipos de flores.</p>";
        }
      });
  }

  // Inicialização
  carregarTiposDeFlores();
})();
