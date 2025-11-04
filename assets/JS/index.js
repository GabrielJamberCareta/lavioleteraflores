document.addEventListener("DOMContentLoaded", () => {
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu-dropdown");

  window.scrollTo(0, 0);

  // Para navegadores que restauram o scroll rapidamente, usamos um pequeno delay
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 1);

  if (hamburgerBtn && mobileMenu) {
    // 1. Função auxiliar para fechar o menu
    const closeMenu = () => {
      hamburgerBtn.classList.remove("is-active");
      mobileMenu.classList.remove("is-open");
    };

    // 2. Abrir/Fechar ao clicar no botão
    hamburgerBtn.addEventListener("click", () => {
      // Alterna a classe para a animação do X no hambúrguer
      hamburgerBtn.classList.toggle("is-active");

      // Alterna a classe para deslizar o menu
      mobileMenu.classList.toggle("is-open");
    });

    // 3. Fechar o menu ao clicar em um link (mantido)
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        // Fecha o menu
        closeMenu();
      });
    });

    // 4. 🛑 NOVO: Fechar ao clicar fora do menu
    document.addEventListener("click", (event) => {
      // Verifica se o menu está aberto
      const isMenuOpen = mobileMenu.classList.contains("is-open");

      // Verifica se o clique não foi no botão do hambúrguer E não foi dentro do menu
      if (
        isMenuOpen &&
        !mobileMenu.contains(event.target) &&
        !hamburgerBtn.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }
});

// Carrossel

const slides = document.querySelectorAll(".slide");

if (slides.length > 0) {
  const prevBtn = document.querySelector(".prev");
  const nextBtn = document.querySelector(".next");
  const indicators = document.querySelector(".indicators");

  let currentIndex = 0;

  /* Criar os indicadores dinamicamente */
  slides.forEach((_, i) => {
    const dot = document.createElement("span");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => showSlide(i));
    indicators.appendChild(dot);
  });

  const dots = indicators.querySelectorAll("span");

  function showSlide(index) {
    slides[currentIndex].classList.remove("active");
    dots[currentIndex].classList.remove("active");

    currentIndex = index;

    slides[currentIndex].classList.add("active");
    dots[currentIndex].classList.add("active");
  }

  function showNext() {
    let index = (currentIndex + 1) % slides.length;
    showSlide(index);
  }

  function showPrev() {
    let index = (currentIndex - 1 + slides.length) % slides.length;
    showSlide(index);
  }

  nextBtn.addEventListener("click", showNext);
  prevBtn.addEventListener("click", showPrev);

  /* Auto play */
  setInterval(showNext, 5000); // troca a cada 5 segundos
}

// Selecionar todos os carrosséis
document.querySelectorAll(".carousel-container").forEach((container) => {
  const track = container.querySelector(".carousel-track");
  const dots = container.querySelectorAll(".dot");
  const cards = container.querySelectorAll(".card");

  let currentIndex = Math.floor((cards.length - 1) / 2);
  let autoSlideInterval;

  function updateCarousel(index) {
    const cardWidth = cards[0].offsetWidth + 20; // largura + margin
    const containerWidth = container.offsetWidth;

    // centralizar o card escolhido
    const offset = (containerWidth - cardWidth) / 2;
    track.style.transform = `translateX(${-index * cardWidth + offset}px)`;

    dots.forEach((dot) => dot.classList.remove("active"));
    if (dots[index]) dots[index].classList.add("active");
  }

  // 👉 Navegação pelos dots
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      currentIndex = index;
      updateCarousel(currentIndex);
      resetAutoSlide();
    });
  });

  // 👉 Arrastar com mouse/touch
  let startX = 0;
  let isDragging = false;

  function startDrag(e) {
    isDragging = true;
    startX = e.pageX || e.touches[0].pageX;
  }

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;

    const endX = e.pageX || (e.changedTouches && e.changedTouches[0].pageX);
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
      // sensibilidade
      if (diff > 0 && currentIndex < cards.length - 1) {
        currentIndex++; // arrastou para a esquerda → próximo
      } else if (diff < 0 && currentIndex > 0) {
        currentIndex--; // arrastou para a direita → anterior
      }
      updateCarousel(currentIndex);
      resetAutoSlide();
    }
  }

  track.addEventListener("mousedown", startDrag);
  track.addEventListener("touchstart", startDrag);

  document.addEventListener("mouseup", endDrag);
  document.addEventListener("touchend", endDrag);

  // 👉 Auto slide
  function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % cards.length;
      updateCarousel(currentIndex);
    }, 6000); // tempo em ms (4s aqui)
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  // Inicializar
  updateCarousel(currentIndex);
  startAutoSlide();
});

// Nossos Clientes

const track = document.querySelector(".clientes-track");
const logos = document.querySelectorAll(".cliente-logo");

let index = 0;
const logoWidth = logos[0].offsetWidth + 40; // largura + margin
const total = logos.length;

function slideNext() {
  index++;
  track.style.transition = "transform 0.8s ease-in-out";
  track.style.transform = `translateX(${-index * logoWidth}px)`;

  // Quando chega no fim → reset suave
  if (index === total) {
    setTimeout(() => {
      track.style.transition = "none"; // remove animação
      index = 0;
      track.style.transform = `translateX(0)`;
    }, 850); // esperar terminar a transição
  }
}

setInterval(slideNext, 2000); // muda a cada 2s
