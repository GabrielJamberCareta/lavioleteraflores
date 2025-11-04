// assets/JS/listagem-tipo.js
// Script para listar produtos com base nos parâmetros 'tipo' OU 'categoria' da URL

const listaProdutosContainer = document.getElementById(
  "produtos-listagem-container"
);
// Nota: O 'selectOrdenacao' não existe no listagem-tipo.html enviado,
// mas mantive a referência caso você o adicione no futuro.
const selectOrdenacao = document.getElementById("ordenar");
const breadcrumbTipoEl = document.getElementById("breadcrumb-tipo-dinamico");
const tituloPaginaEl = document.getElementById("titulo-pagina");

let todosProdutos = [];
let produtosFiltrados = [];

// ===================================
// 1. FUNÇÕES AUXILIARES DA URL (AGORA LÊ TIPO OU CATEGORIA)
// ===================================

/**
 * Retorna o critério de filtro da URL (tipo ou categoria).
 * @returns {object} {chave: 'tipo' | 'categoria', valor: string} ou {chave: null}
 */
function obterCriteriosDeFiltro() {
  const params = new URLSearchParams(window.location.search);
  const tipo = params.get("tipo");
  const categoria = params.get("categoria");

  if (tipo) {
    return { chave: "tipo", valor: tipo.toLowerCase() };
  }
  if (categoria) {
    return { chave: "categoria", valor: categoria.toLowerCase() };
  }
  return { chave: null, valor: null };
}

function atualizarBreadcrumb(criterios) {
  const { chave, valor } = criterios;

  if (!chave) return; // Não atualiza se não há filtro

  const nomeFormatado = valor.charAt(0).toUpperCase() + valor.slice(1);

  if (breadcrumbTipoEl) {
    breadcrumbTipoEl.textContent = nomeFormatado;
  }
  if (tituloPaginaEl) {
    // Sugestão: Título da página mais descritivo
    tituloPaginaEl.textContent = `${nomeFormatado} | Lista de Produtos`;
  }
}

// ===================================
// 2. FUNÇÃO DE RENDERIZAÇÃO
// ===================================
function renderizarProdutos(produtos) {
  if (!listaProdutosContainer) return;

  listaProdutosContainer.innerHTML = ""; // Limpa o container

  if (produtos.length === 0) {
    listaProdutosContainer.innerHTML =
      '<p class="erro-mensagem">Nenhum produto encontrado para esta seleção.</p>';
    return;
  } // 🔹 Renderiza os cards

  produtos.forEach((p) => {
    const card = document.createElement("div");
    card.classList.add("card"); // Verifica se existe preço antigo (promoção)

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
          .replace(".", ",")}</p>`; // A descrição deve ser mantida ou removida com base no seu CSS/layout

    const descricaoHTML = p.descricao
      ? `<p class="produto-descricao">${p.descricao}</p>`
      : ""; // Define a URL final para o detalhe do produto (detalhe-produto.html) // Passando o ID e o 'tipo' OU 'categoria' (o que for relevante) como referência.

    // Usamos o parâmetro 'ref' para ajudar no breadcrumb da página de detalhe.
    const criterios = obterCriteriosDeFiltro();
    const refParam = criterios.chave
      ? `&ref=${criterios.chave}-${criterios.valor}`
      : "";

    const finalUrl = `detalhe-produto.html?id=${p.id}${refParam}`;

    card.innerHTML = `<a href="${finalUrl}"><img src="${p.imagem}" alt="${p.titulo}" class="produto-img"></a><h3 class="produto-titulo">${p.titulo}</h3> ${descricaoHTML}${precoHTML} <a href="${finalUrl}" class="btn-comprar btn-ver-detalhes">Ver produto</a>`;

    listaProdutosContainer.appendChild(card);
  });
}

// ===================================
// 3. FUNÇÃO DE FILTRAGEM E ORDENAÇÃO
// ===================================
function filtrarEOrdenar() {
  // Cria uma cópia para ordenar
  produtosFiltrados = [...todosProdutos]; // Aplica ordenação se houver um critério selecionado

  if (selectOrdenacao) {
    const criterio = selectOrdenacao.value;

    switch (criterio) {
      case "vendidosDesc":
        produtosFiltrados.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
        break;
      case "precoDesc": // Maior preço
        produtosFiltrados.sort((a, b) => b.preco - a.preco);
        break;
      case "precoAsc": // Menor preço
        produtosFiltrados.sort((a, b) => a.preco - b.preco);
        break;
      default: // Mantém a ordem original ou aplica a ordenação padrão (mais vendidos, por exemplo)
        produtosFiltrados.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));
        break;
    }
  }

  renderizarProdutos(produtosFiltrados);
}

// ===================================
// 4. FUNÇÃO PRINCIPAL DE CARREGAMENTO
// ===================================
function carregarProdutos() {
  const criterios = obterCriteriosDeFiltro();

  if (!criterios.chave) {
    listaProdutosContainer.innerHTML =
      "<h1>Filtro de produto (tipo ou categoria) não especificado na URL.</h1>";
    return;
  }

  atualizarBreadcrumb(criterios);

  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      // FILTRO CRUCIAL: Filtra todos os produtos que correspondem ao critério da URL
      todosProdutos = data.filter((p) => {
        const valorProduto = p[criterios.chave];

        // Tratamento para campo que pode ser string ou array (como 'categoria')
        if (Array.isArray(valorProduto)) {
          return valorProduto
            .map((v) => v.toLowerCase())
            .includes(criterios.valor);
        }

        return valorProduto && valorProduto.toLowerCase() === criterios.valor;
      });

      if (todosProdutos.length === 0) {
        listaProdutosContainer.innerHTML = `<p class="erro-mensagem">Nenhum produto encontrado para ${
          criterios.chave
        }: "${criterios.valor.toUpperCase()}".</p>`;
        return;
      } // Preenchimento do select de ordenação e renderização inicial

      if (selectOrdenacao) {
        // Adiciona o listener APENAS se o elemento existir
        selectOrdenacao.addEventListener("change", filtrarEOrdenar);
      }

      filtrarEOrdenar(); // Renderiza os produtos inicialmente ordenados
    })
    .catch((err) => {
      console.error("Erro ao carregar ou processar JSON:", err);
      listaProdutosContainer.innerHTML =
        '<p class="erro-mensagem">Erro ao carregar produtos.</p>';
    });
}

// Inicialização
carregarProdutos();
