document.addEventListener("DOMContentLoaded", () => {
  // Seleciona todos os elementos com a classe 'counter'
  const counters = document.querySelectorAll(".counter");

  // Função principal que executa a animação de contagem
  const animateCounter = (counter) => {
    // Pega o valor alvo original (ex: "+ 30", "+ 12K", "100%")
    const targetText = counter.getAttribute("data-target");

    // Extrai o valor numérico puro. Ex: "+ 12K" -> 12000
    const targetValue = parseInt(targetText.replace(/\D/g, ""), 10);

    // 🛑 NOVO: Extrai o prefixo (caracteres no início, ex: "+ ")
    // Usa uma regex mais simples para pegar o que não for número no começo
    const prefix = targetText.match(/^[^\d]+/g)
      ? targetText.match(/^[^\d]+/g)[0]
      : "";

    // 🛑 NOVO: Extrai o sufixo (caracteres no final, ex: "K" ou "%")
    // Usa uma regex para pegar o que não for número no final (exclui o que foi pego pelo prefixo)
    let suffix = targetText.match(/[^\d]+$/g)
      ? targetText.match(/[^\d]+$/g)[0]
      : "";

    // Ajuste para o 100% que não tem prefixo, garantindo que o % seja sempre o sufixo
    if (targetText.includes("%") && !suffix.includes("%")) {
      suffix = "%";
    }

    let currentCount = 0;
    const duration = 2000; // 2 segundos
    const step = targetValue / (duration / 16); // Cálculo mais preciso (60 FPS = 16ms)

    // Função que atualiza o contador
    const updateCount = () => {
      currentCount += step;

      if (currentCount < targetValue) {
        // Arredonda para cima para evitar números flutuantes na exibição
        const displayedNumber = Math.ceil(currentCount);

        // 🛑 CORREÇÃO: Aplica prefixo e sufixo a cada atualização
        counter.textContent =
          prefix + displayedNumber.toLocaleString("pt-BR") + suffix;

        // Chama a próxima atualização
        requestAnimationFrame(updateCount);
      } else {
        // Garante que o número final seja o valor exato original (ex: "+ 30")
        counter.textContent = targetText;
      }
    };

    updateCount();
  };

  // ... O restante do código do Intersection Observer permanece o mesmo ...

  // ----------------------------------------------------
  // Lógica do Intersection Observer
  // ----------------------------------------------------

  // Configuração: dispara quando 50% do elemento estiver visível
  const options = {
    root: null, // viewport
    rootMargin: "0px",
    threshold: 0.5, // 50% visível
  };

  // Callback para o observador
  const observerCallback = (entries, observer) => {
    entries.forEach((entry) => {
      // Se o elemento estiver visível (ou seja, entry.isIntersecting é true)
      if (entry.isIntersecting) {
        // Inicia a contagem
        animateCounter(entry.target);
        // Para de observar este elemento para que a contagem não reinicie
        observer.unobserve(entry.target);
      }
    });
  };

  // Cria o observador
  const counterObserver = new IntersectionObserver(observerCallback, options);

  // Começa a observar cada contador
  counters.forEach((counter) => {
    // Adiciona um atributo para evitar que o observador rode duas vezes
    counter.setAttribute("data-is-counting", "false");
    counterObserver.observe(counter);
  });
});
