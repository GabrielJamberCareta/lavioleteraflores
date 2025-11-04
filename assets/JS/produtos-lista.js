// ============================
// VARIÁVEIS DE ESTADO E REFERÊNCIAS
// ============================
const lista = document.getElementById("lista-produtos");

let produtos = [];

// 🔹 VARIÁVEIS DE ESTADO PARA ORDENAÇÃO E FILTRO
let currentSortValue = "vendidosDesc"; // Valor padrão: Mais vendidos
let currentFlowerType = "todos"; // 🆕 NOVO: Valor padrão para Tipo de Flor

// NOTA: Removida a referência 'tipoSelect', pois ele era do <select> nativo.
// NOTA: Removidas as referências diretas a 'customSelectWrapper', 'selectedBox', etc.
//       Elas serão configuradas na função 'setupCustomDropdown'.

// ============================
// FUNÇÃO DE INICIALIZAÇÃO DE DROP-DOWN CUSTOMIZADO
// ============================
function setupCustomDropdown(wrapperId, stateKey) {
  const customSelectWrapper = document.getElementById(wrapperId);
  if (!customSelectWrapper) return;

  const selectedBox = customSelectWrapper.querySelector(".select-selected");
  const itemsList = customSelectWrapper.querySelector(".select-items");

  // 1. Abre/fecha a lista
  selectedBox.addEventListener("click", function (e) {
    e.stopPropagation();
    // 🛑 NOVO: Fecha todos os outros dropdowns customizados abertos
    document.querySelectorAll(".select-items").forEach((list) => {
      if (list !== itemsList) {
        list.classList.add("select-hide");
      }
    });
    itemsList.classList.toggle("select-hide");
  });

  // 2. Seleciona um item e filtra
  itemsList.querySelectorAll("div").forEach((item) => {
    item.addEventListener("click", function (e) {
      // A. Atualiza o texto da caixa principal
      selectedBox.innerHTML = this.innerHTML;

      // B. Esconde a lista
      itemsList.classList.add("select-hide");

      // C. Atualiza o valor de estado correto e re-renderiza
      const newValue = this.getAttribute("data-value");

      if (stateKey === "sort") {
        currentSortValue = newValue; // Atualiza o estado de Ordenação
      } else if (stateKey === "type") {
        currentFlowerType = newValue; // 🆕 NOVO: Atualiza o estado de Tipo de Flor
      }

      renderizarProdutos(); // Dispara o filtro
    });
  });

  // 3. Fecha a lista se clicar em qualquer outro lugar da página
  document.addEventListener("click", function () {
    itemsList.classList.add("select-hide");
  });
}

// ============================
// FUNÇÃO PRINCIPAL DE RENDERIZAÇÃO
// ============================
function renderizarProdutos() {
  let produtosFiltrados = [...produtos];

  // 1. 🔹 Filtrar pela categoria da página (Lógica Mantida)
  if (typeof categoriaPagina !== "undefined") {
    const categoriaParaFiltrar = categoriaPagina.toLowerCase().trim();
    if (categoriaParaFiltrar === "mais-vendidos") {
      // 1. ORDENA: Ordena todos por 'vendidos' (o mais vendido primeiro)
      produtosFiltrados.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));

      // 2. LIMITA: Pega apenas os 9 primeiros (os mais vendidos)
      produtosFiltrados = produtosFiltrados.slice(0, 9);

      // 3. Pula o restante da lógica de filtro de categoria/tipo
    } else if (categoriaParaFiltrar === "promocao") {
      produtosFiltrados = produtosFiltrados.filter((p) => p.precoAntigo);
    } else if (categoriaParaFiltrar === "buquê") {
      produtosFiltrados = produtosFiltrados.filter(
        (p) => p.tipo && p.tipo.toLowerCase() === "buquê"
      );
    } else {
      produtosFiltrados = produtosFiltrados.filter((p) =>
        Array.isArray(p.categoria)
          ? p.categoria
              .map((c) => c.toLowerCase())
              .includes(categoriaParaFiltrar)
          : p.categoria && p.categoria.toLowerCase() === categoriaParaFiltrar
      );
    }
  }

  // 2. 🔹 NOVO: Filtrar por Tipo de Flor (Lendo de currentFlowerType)
  if (currentFlowerType !== "todos") {
    const tipoDesejado = currentFlowerType.toLowerCase();

    // Se a página for de Assinaturas (ou outra que use o filtro de tipo),
    // ele vai filtrar o campo 'tipo' ou o 'título' do produto.
    produtosFiltrados = produtosFiltrados.filter((p) => {
      // Verifica se a chave 'tipo' ou 'título' contém o tipo de flor desejado
      const tipoMatch = p.tipo && p.tipo.toLowerCase().includes(tipoDesejado);
      const tituloMatch =
        p.titulo && p.titulo.toLowerCase().includes(tipoDesejado);

      return tipoMatch || tituloMatch;
    });
  }

  // 3. 🔹 Ordenação (Lendo de currentSortValue)
  switch (currentSortValue) {
    case "vendidosDesc":
      produtosFiltrados.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
      break;
    case "vendidosAsc":
      produtosFiltrados.sort((a, b) => (a.vendidos || 0) - (b.vendidos || 0));
      break;
    case "precoDesc": // Maior preço (Descendente)
      // 🛑 CORREÇÃO: Garante que 'preco' é um número antes de subtrair
      produtosFiltrados.sort((a, b) => Number(b.preco) - Number(a.preco));
      break;
    case "precoAsc": // Menor preço (Ascendente)
      // 🛑 CORREÇÃO: Garante que 'preco' é um número antes de subtrair
      produtosFiltrados.sort((a, b) => Number(a.preco) - Number(b.preco));
      break;
  }

  // 🔹 Limpa a lista e Renderiza os cards (Código de Renderização Mantido)
  lista.innerHTML = "";

  if (produtosFiltrados.length === 0) {
    lista.innerHTML =
      '<p style="text-align: center; width: 100%; padding: 20px;">Nenhum produto encontrado nesta categoria.</p>';
    return;
  }

  // ... (Seu código de iteração e criação dos cards continua aqui) ...
  produtosFiltrados.forEach((p) => {
    const card = document.createElement("div");
    card.classList.add("card");

    const precoHTML = p.precoAntigo
      ? `<p class="produto-preco preco-antigo">de R$ ${p.precoAntigo
          .toFixed(2)
          .replace(
            ".",
            ","
          )}</p><p class="produto-preco preco-novo">por R$ ${p.preco
          .toFixed(2)
          .replace(".", ",")}</p>`
      : `<p class="produto-preco">R$ ${p.preco
          .toFixed(2)
          .replace(".", ",")}</p>`;

    const descricaoHTML =
      typeof exibirDescricao !== "undefined" && exibirDescricao
        ? `<p class="produto-descricao">${p.descricao}</p>`
        : "";

    let refPageFormatted = "categoria-home";

    if (typeof categoriaPagina !== "undefined") {
      refPageFormatted = `categoria-${categoriaPagina.toLowerCase().trim()}`;
    }

    const finalUrl =
      typeof urlDetalhe !== "undefined"
        ? `${urlDetalhe}${p.id}&ref=${refPageFormatted}`
        : `detalhe-produto.html?id=${p.id}&ref=${refPageFormatted}`;

    card.innerHTML = `<a href="${finalUrl}"><img src="${p.imagem}" alt="${p.titulo}" class="produto-img"></a><h3 class="produto-titulo">${p.titulo}</h3>${precoHTML}${descricaoHTML}<a href="${finalUrl}" class="btn-comprar btn-ver-detalhes">Ver produto</a>`;

    lista.appendChild(card);
  });
}

// ============================
// CARREGAR O JSON
// ============================
function carregarProdutos() {
  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      produtos = data;
      renderizarProdutos(); // 1. Renderiza a lista inicial

      // 2. 🛑 INICIALIZAÇÃO DE AMBOS OS DROPDOWNS AQUI!
      // Note que usamos 'sort' e 'type' como chaves de estado para a função setup.
      setupCustomDropdown("ordenar-custom", "sort");
      setupCustomDropdown("tipo-flor-custom", "type");
    })
    .catch((err) => {
      console.error("Erro ao carregar JSON:", err);
      lista.innerHTML =
        '<p style="text-align: center; width: 100%; padding: 20px; color: red;">Não foi possível carregar o catálogo de produtos.</p>';
    });
}

// ============================
// INICIALIZAÇÃO
// ============================
carregarProdutos();
