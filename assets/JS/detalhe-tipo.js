// assets/JS/detalhe-tipo.js

const tipoInfoContainer = document.getElementById("tipo-info-container");
const conteudoDetalhadoContainer = document.getElementById(
  "conteudo-detalhado-container"
);
const breadcrumbEl = document.getElementById("breadcrumb-tipo-flor");

// ===================================
// 1. FUNÇÕES AUXILIARES
// ===================================
function getTipoDaUrl() {
  // Pega o parâmetro 'tipo' da URL (ex: ?tipo=orquidea)
  const params = new URLSearchParams(window.location.search);
  return params.get("tipo");
}

function renderizarConteudoDetalhado(tipoData) {
  if (!tipoData.conteudoDetalhado || tipoData.conteudoDetalhado.length === 0)
    return;

  let html = "";

  // 1. Renderização do Menu de Abas (abasHTML permanece igual)
  const abasHTML = tipoData.conteudoDetalhado
    .map(
      (secao, index) =>
        `<a href="#" class="aba-menu ${
          index === 0 ? "aba-ativa" : ""
        }" data-target="secao-${index}">
            ${secao.tituloSecao}
        </a>`
    )
    .join("");

  html += `<div class="abas-menu-container">${abasHTML}</div>`;

  // 2. Renderização do Conteúdo de cada Aba
  const conteudoHTML = tipoData.conteudoDetalhado
    .map((secao, index) => {
      // NOVO: Renderiza parágrafos usando a classe definida no JSON
      const paragrafosHTML = secao.paragrafos
        .map((p) => {
          // Verifica se o objeto p tem a chave 'classe', caso contrário usa 'paragrafo-conteudo'
          const classe = p.classe || "paragrafo-conteudo";

          // Usa o campo 'texto' para o conteúdo
          return `<p class="${classe}">${p.texto}</p>`;
        })
        .join("");

      // A DIV que contém o conteúdo da aba
      return `<div id="secao-${index}" class="aba-conteudo ${
        index === 0 ? "conteudo-ativo" : ""
      }">
                    ${paragrafosHTML}
                </div>`;
    })
    .join("");

  html += `<div class="abas-conteudo-wrapper">${conteudoHTML}</div>`;

  conteudoDetalhadoContainer.innerHTML = html;
  setupAbas();
}

function setupAbas() {
  const abas = document.querySelectorAll(".aba-menu");
  const conteudos = document.querySelectorAll(".aba-conteudo");

  abas.forEach((aba) => {
    aba.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = e.target.getAttribute("data-target");

      // Remove a classe ativa de todas as abas
      abas.forEach((a) => a.classList.remove("aba-ativa"));
      e.target.classList.add("aba-ativa");

      // Esconde todos os conteúdos
      conteudos.forEach((c) => c.classList.remove("conteudo-ativo"));

      // Mostra o conteúdo alvo
      document.getElementById(targetId).classList.add("conteudo-ativo");
    });
  });
}

// ===================================
// 2. FUNÇÃO PRINCIPAL DE RENDERIZAÇÃO
// ===================================
function renderizarDetalheTipo(tipoData) {
  // 1. Breadcrumb
  if (breadcrumbEl) {
    breadcrumbEl.textContent = tipoData.titulo;
  }

  // 2. Monta o HTML principal (usando classes semelhantes ao detalhe-produto)
  tipoInfoContainer.innerHTML = `
        <div class="galeria-produto tipo-galeria">
            <img src="${tipoData.imagemPrincipal}" alt="${tipoData.titulo}" class="imagem-principal">
        </div>

        <div class="info-assinatura tipo-info">
            <h2 class="titulo-assinatura">${tipoData.titulo}</h2>
            
            <p class="resumo-tipo">${tipoData.subtitulo}</p>
            <p class="descricao-assinatura">${tipoData.resumo}</p>
            
            <a href="./listagem-tipo.html?tipo=${tipoData.tipo}" class="btn-assinatura btn-saiba-mais">
    SAIBA MAIS
</a>
        </div>
    `;

  // 3. Renderiza e configura as abas de conteúdo detalhado
  renderizarConteudoDetalhado(tipoData);
}

// ===================================
// 3. FUNÇÃO PRINCIPAL DE CARREGAMENTO
// ===================================
function carregarDetalheTipo() {
  const tipo = getTipoDaUrl();

  if (!tipo) {
    tipoInfoContainer.innerHTML = "<h1>Tipo de flor não especificado.</h1>";
    return;
  }

  // Carrega o NOVO JSON de informações detalhadas
  fetch("./assets/JSON/tipos-flores-info.json")
    .then((res) => res.json())
    .then((data) => {
      // Procura a informação do tipo pelo campo 'tipo' (ex: 'orquidea')
      const tipoData = data.find((t) => t.tipo === tipo);

      if (tipoData) {
        renderizarDetalheTipo(tipoData);
      } else {
        tipoInfoContainer.innerHTML = `<h1>Informações detalhadas para "${tipo}" não encontradas.</h1>`;
      }
    })
    .catch((err) => {
      console.error("Erro ao carregar ou processar JSON:", err);
      tipoInfoContainer.innerHTML =
        "<h1>Erro ao carregar informações. Tente novamente mais tarde.</h1>";
    });
}

// Inicialização
carregarDetalheTipo();
