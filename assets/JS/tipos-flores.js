// assets/JS/tipos-flores.js

const listaProdutosContainer = document.getElementById(
  "produtos-listagem-container"
);

// 🛑 NOVAS REFERÊNCIAS para o Dropdown Customizado
const customSelectWrapper = document.getElementById("ordenar-tipo-custom");
const selectSelectedBox = customSelectWrapper
  ? customSelectWrapper.querySelector(".select-selected")
  : null;
const opcoesContainer = customSelectWrapper
  ? document.getElementById("opcoes-tipos-container")
  : null; // O container onde as DIVs de opção vão

let todosProdutos = []; // Para armazenar o JSON completo
let currentTipoFiltro = "todos"; // Estado inicial do filtro

// O link para a nova página de listagem POR TIPO (usada no botão "Ver Tipo")
const urlListagemTipo = "detalhe-tipo.html?tipo=";

// ===================================
// FUNÇÃO AUXILIAR: CRIA O CARD/SECTION DO TIPO (Mantida)
// ===================================
function criarSecaoTipo(tipo, produtosDoTipo) {
  // ... (Sua função criarSecaoTipo é mantida inalterada) ...
  const nomeDoTipo = tipo.charAt(0).toUpperCase() + tipo.slice(1);

  // Pega a primeira imagem de um produto para representar o tipo
  const imagemRepresentativa =
    produtosDoTipo[0]?.imagem || "./assets/placeholder.webp";

  // O URL para o botão (leva para a página que lista todos os produtos deste tipo)
  const finalUrl = `${urlListagemTipo}${tipo.toLowerCase()}`;

  // Cria o elemento principal do Card
  const card = document.createElement("div");
  card.classList.add("card");
  card.setAttribute("data-tipo", tipo.toLowerCase());

  // HTML INJETADO (ESPELHA O PRODUTOS-LISTA.JS, SEM PREÇO E DESCRIÇÃO)
  card.innerHTML = `<img src="${imagemRepresentativa}" alt="${nomeDoTipo}" class="produto-img"><h3 class="produto-titulo">${nomeDoTipo}</h3><a href="${finalUrl}" class="btn-comprar btn-ver-detalhes">Saiba Mais</a>`;

  return card;
}

// ===================================
// FUNÇÃO PRINCIPAL: RENDERIZA OS TIPOS AGRUPADOS
// ===================================
// 🛑 O filtro agora recebe a variável de estado global: currentTipoFiltro
function renderizarTipos(produtos) {
  const tipoFiltro = currentTipoFiltro; // Pega o estado atual // 1. Limpa o container

  listaProdutosContainer.innerHTML = ""; // 2. Agrupa os produtos por Tipo (produto.tipo) (Lógica mantida)

  const produtosAgrupados = produtos.reduce((grupos, produto) => {
    const tipo = produto.tipo;
    if (tipo && produto.imagem) {
      if (!grupos[tipo]) {
        grupos[tipo] = [];
      }
      grupos[tipo].push(produto);
    }
    return grupos;
  }, {}); // 3. Filtra os tipos a serem renderizados (Lógica mantida)

  let tiposParaRenderizar = Object.keys(produtosAgrupados);

  if (tipoFiltro !== "todos") {
    tiposParaRenderizar = tiposParaRenderizar.filter(
      (tipo) => tipo.toLowerCase() === tipoFiltro
    );
  } // 4. Renderiza cada grupo (card) (Lógica mantida)

  if (tiposParaRenderizar.length === 0) {
    listaProdutosContainer.innerHTML = `<p class="erro-mensagem">Nenhum tipo de produto encontrado para o filtro selecionado.</p>`;
    return;
  } // Ordena os tipos alfabeticamente

  tiposParaRenderizar.sort();

  tiposParaRenderizar.forEach((tipo) => {
    const cardElement = criarSecaoTipo(tipo, produtosAgrupados[tipo]);
    listaProdutosContainer.appendChild(cardElement);
  });
}

// ===================================
// FUNÇÃO DE POPULAÇÃO E EVENTOS DO DROP-DOWN CUSTOMIZADO
// ===================================
function configurarDropdownCustomizado(tiposUnicos) {
  if (!customSelectWrapper || !selectSelectedBox || !opcoesContainer) {
    return; // Sai se os elementos HTML não forem encontrados
  }

  // 1. Popula o Container de Opções (select-items)
  let optionsHTML = '<div data-value="todos">Todos os Tipos</div>';
  tiposUnicos.forEach((tipo) => {
    if (typeof tipo === "string" && tipo.length > 0) {
      const nomeFormatado = tipo.charAt(0).toUpperCase() + tipo.slice(1);
      optionsHTML += `<div data-value="${tipo.toLowerCase()}">${nomeFormatado}</div>`;
    }
  });
  opcoesContainer.innerHTML = optionsHTML;

  // 2. Define o valor inicial da caixa principal
  selectSelectedBox.innerHTML = "Todos os Tipos";

  // 3. Configura o evento de abrir/fechar (Mesma lógica dos outros dropdowns)
  selectSelectedBox.addEventListener("click", function (e) {
    e.stopPropagation();
    opcoesContainer.classList.toggle("select-hide");
  });

  // 4. Configura o evento de clique nas opções
  opcoesContainer.querySelectorAll("div").forEach((item) => {
    item.addEventListener("click", function (e) {
      // A. Atualiza o texto da caixa principal
      selectSelectedBox.innerHTML = this.innerHTML;

      // B. Esconde a lista
      opcoesContainer.classList.add("select-hide");

      // C. Atualiza o estado e re-renderiza
      currentTipoFiltro = this.getAttribute("data-value"); // 👈 Atualiza o estado
      renderizarTipos(todosProdutos); // 👈 Dispara o filtro
    });
  });

  // 5. Fecha a lista se clicar em qualquer outro lugar da página
  document.addEventListener("click", function () {
    opcoesContainer.classList.add("select-hide");
  });
}

// ===================================
// FUNÇÃO DE INICIALIZAÇÃO
// ===================================
function carregarTiposDeFlores() {
  if (!listaProdutosContainer || !customSelectWrapper) {
    console.error(
      "ERRO: O container de listagem ou o dropdown customizado não foram encontrados no HTML."
    );
    return;
  } // 1. Carrega o JSON

  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      todosProdutos = data.filter((p) => p.tipo);

      if (todosProdutos.length === 0) {
        listaProdutosContainer.innerHTML =
          '<p class="erro-mensagem">Nenhum tipo de flor válido encontrado no JSON.</p>';
        return;
      } // 2. Popula e configura o Dropdown Customizado

      const tiposUnicos = [
        ...new Set(todosProdutos.map((p) => p.tipo).filter((t) => t)),
      ].sort();
      configurarDropdownCustomizado(tiposUnicos); // 3. Renderiza a lista inicial (com o filtro "todos")

      renderizarTipos(todosProdutos);
    })
    .catch((err) => {
      console.error("Erro ao carregar ou processar JSON:", err);
      listaProdutosContainer.innerHTML =
        '<p class="erro-mensagem">Erro ao carregar produtos. Verifique o console.</p>';
    });
}

// Inicialização
carregarTiposDeFlores();
