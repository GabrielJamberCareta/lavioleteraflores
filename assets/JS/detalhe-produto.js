// assets/JS/detalhe-produto.js

const produtoContainer = document.getElementById("produto-detalhe-container");
const erroContainer = document.getElementById("erro-produto");

// Seu número de WhatsApp
const numeroWhatsapp = "5511946797536";

// ===================================
// FUNÇÕES AUXILIARES DA GALERIA
// ===================================

// Função para criar o elemento de mídia principal (Imagem ou Vídeo)
function createMediaElement(src, type, altText) {
  if (type === "video") {
    // Adicione 'autoplay' para iniciar automaticamente, 'muted' é essencial para autoplay funcionar em muitos navegadores
    return `<video src="${src}" controls autoplay loop muted class="imagem-principal media-active">Seu navegador não suporta a tag de vídeo.</video>`;
  } else {
    return `<img src="${src}" alt="${altText}" class="imagem-principal media-active">`;
  }
}

// ===================================
// 1. FUNÇÃO PARA EXTRAIR O ID DA URL
// ===================================
function getProdutoIdDaUrl() {
  const params = new URLSearchParams(window.location.search); // Retorna o valor do parâmetro 'id'
  return parseInt(params.get("id"));
}

// ===================================
// 2. FUNÇÃO PARA RENDERIZAR O PRODUTO
// ===================================
function renderizarProdutoDetalhe(produto) {
  // -----------------------------------------------------------
  // DETECÇÃO DO TIPO DE PRODUTO
  // -----------------------------------------------------------
  const isAssinatura = Array.isArray(produto.categoria)
    ? produto.categoria.includes("assinatura")
    : produto.categoria === "assinatura";

  erroContainer.style.display = "none"; // ----------------------------------------------------------- // AJUSTE DINÂMICO DO BREADCRUMB // -----------------------------------------------------------

  const categoriaEl = document.getElementById("breadcrumb-categoria");
  const tipoEl = document.getElementById("breadcrumb-tipo"); // Este elemento não existe no HTML enviado, mas mantemos o código
  const tituloEl = document.getElementById("breadcrumb-titulo"); // Este elemento não existe no HTML enviado, mas mantemos o código

  const params = new URLSearchParams(window.location.search);
  const refPageParam = params.get("ref"); // Ex: 'tipo-rosa' ou 'categoria-assinatura'

  let categoriaPrincipal = "Loja";
  let urlCategoria = "index.html";

  if (refPageParam) {
    // Ex: 'tipo-rosa' se torna ['tipo', 'rosa']
    const [refKey, refValue] = refPageParam.split("-");

    if (refKey === "tipo") {
      categoriaPrincipal = refValue.charAt(0).toUpperCase() + refValue.slice(1);
      urlCategoria = `listagem-tipo.html?tipo=${refValue}`;
    } else if (refKey === "categoria") {
      if (refValue === "assinatura") {
        categoriaPrincipal = "Planos de Assinatura";
        urlCategoria = "plano-de-assinatura.html"; // Redireciona para a página dedicada
      } else if (refValue === "promocao") {
        categoriaPrincipal = "Promoções";
        urlCategoria = "promocoes.html"; // Redireciona para a página dedicada
      } else {
        categoriaPrincipal =
          refValue.charAt(0).toUpperCase() + refValue.slice(1);
        urlCategoria = `listagem-tipo.html?categoria=${refValue}`;
      }
    }
  } else {
    // Fallback para a lógica original (se vier de outra página)
    const categoriaJson = Array.isArray(produto.categoria)
      ? produto.categoria[0]
      : produto.categoria;
    categoriaPrincipal =
      categoriaJson.charAt(0).toUpperCase() + categoriaJson.slice(1);
    urlCategoria =
      categoriaJson === "assinatura"
        ? "plano-de-assinatura.html"
        : `listagem-tipo.html?categoria=${categoriaJson}`;
  }

  // Se o elemento existe, atualiza
  if (categoriaEl) {
    categoriaEl.textContent = categoriaPrincipal;
    categoriaEl.href = `./${urlCategoria}`;
  }

  if (tipoEl && produto.tipo) {
    tipoEl.textContent = ` > ${produto.tipo}`;
  } else if (tipoEl) {
    tipoEl.textContent = "";
  }

  if (tituloEl) {
    tituloEl.textContent = ` > ${produto.titulo}`;
  } // ----------------------------------------------------------- // CRIAÇÃO CONDICIONAL DAS OPÇÕES (FREQUÊNCIA E CORES) // -----------------------------------------------------------

  let camposOpcionaisHTML = "";

  if (isAssinatura) {
    // 🛑 CORREÇÃO AQUI: Acessar as opções aninhadas dentro do objeto 'opcoes'
    const frequenciaOptionsArray = produto.opcoes?.frequencia || []; // Usa encadeamento opcional (?)
    const coresOptionsArray = produto.opcoes?.cores || []; // Gera o HTML das opções de Frequência

    const frequenciaOptions =
      frequenciaOptionsArray.length > 0
        ? frequenciaOptionsArray
            .map(
              (opt) => `<option value="${opt.toLowerCase()}">${opt}</option>`
            )
            .join("")
        : ""; // Gera o HTML das opções de Cores

    const coresOptions =
      coresOptionsArray.length > 0
        ? coresOptionsArray
            .map(
              (opt) => `<option value="${opt.toLowerCase()}">${opt}</option>`
            )
            .join("")
        : ""; // O restante do HTML injetado permanece o mesmo

    camposOpcionaisHTML = `
<div class="opcoes-selecao">
<label for="frequencia">Frequência</label>
<select id="frequencia">
<option value="">Escolha uma opção</option>
${frequenciaOptions}
</select>
</div>

<div class="opcoes-selecao">
<label for="cores">Cores Disponíveis</label>
<select id="cores">
<option value="">Escolha uma opção</option>
${coresOptions}
</select>
</div>`;
  }

  let videoMiniaturaHTML = "";
  if (produto.videoUrl) {
    // Usamos a imagem principal como placeholder para a miniatura do vídeo
    videoMiniaturaHTML = `<img src="${produto.imagem}" alt="Ver Vídeo" class="miniatura video-thumb" data-media-src="${produto.videoUrl}"data-media-type="video">`;
  } // 2. Geração das Miniaturas de Imagem

  const miniaturasHTML = produto.imagensSecundarias
    ? produto.imagensSecundarias
        .map(
          (src) =>
            `<img src="${src}" alt="Detalhe" class="miniatura" data-media-src="${src}" data-media-type="image">`
        )
        .join("")
    : ""; // --- Montando o HTML do Produto ---

  const precoFormatado = produto.preco.toFixed(2).replace(".", ",");
  const textoBotao = isAssinatura ? "ASSINAR" : "COMPRAR"; // CORRIGIDO: O CONTAINER PRINCIPAL DA MÍDIA DEVE SER UMA DIV PARA A TROCA

  produtoContainer.innerHTML = `
<div class="galeria-produto">
<div id="media-principal-container">
</div>
<div class="miniaturas-container">
${videoMiniaturaHTML} ${miniaturasHTML} 
</div>
</div>

<div class="info-assinatura">
<h2 class="titulo-assinatura">${produto.titulo}</h2>
<p class="preco-assinatura">R$ ${precoFormatado}</p>
<p class="frete-info">Frete calculado pelo Whatsapp</p>

<p class="descricao-assinatura">${
    produto.descricaoDetalhada || produto.descricao
  }</p>

<div class="opcoes-selecao">
<label for="quantidade">Quantidade</label>
<select id="quantidade">
<option value="1">1</option>
<option value="2">2</option>
<option value="3">3</option>
</select>
</div>

${camposOpcionaisHTML} 

<button id="btn-finalizar-compra" class="btn-assinatura">
${textoBotao}
</button>
</div>`; // Adiciona o evento de clique ao novo botão (nome unificado)

  document
    .getElementById("btn-finalizar-compra")
    .addEventListener("click", () => {
      finalizarCompra(produto, isAssinatura);
    }); // IMPORTANTE: Chamar a função de galeria APÓS o innerHTML

  setupGaleria(produto);
}

// ===================================
// 3. FUNÇÃO PARA CRIAR LINK WHATSAPP (AGORA COM CONDIÇÃO)
// ===================================
function finalizarCompra(produto, isAssinatura) {
  const qtd = document.getElementById("quantidade").value;

  let mensagem = "";

  if (isAssinatura) {
    const freqSelect = document.getElementById("frequencia");
    const corSelect = document.getElementById("cores");

    const freq = freqSelect ? freqSelect.value : "Não aplicável";
    const cor = corSelect ? corSelect.value : "Não informada"; // Validação básica para assinatura

    if (freq === "" || freq === "Não aplicável") {
      alert("Por favor, selecione a frequência da assinatura.");
      return;
    } // Mensagem para Assinatura

    mensagem = `Olá, gostaria de finalizar a assinatura de *${produto.titulo}*.
- Quantidade: ${qtd}
- Frequência: ${freq}
- Cor Escolhida: ${cor || "Não informada"}
- Preço: R$ ${produto.preco.toFixed(2).replace(".", ",")}`;
  } else {
    // Mensagem para Produto Simples (Buquês, Promoções, Mais Vendidos)

    mensagem = `Olá, gostaria de comprar o produto *${produto.titulo}*
- Quantidade: ${qtd}
- Preço Unitário: R$ ${produto.preco.toFixed(2).replace(".", ",")}
Gostaria de confirmar a disponibilidade e o frete.`;
  }

  const linkWhatsapp = `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(
    mensagem
  )}`; // Redireciona para o WhatsApp

  window.open(linkWhatsapp, "_blank");
}

// ===================================
// 4. FUNÇÃO PRINCIPAL DE CARREGAMENTO
// ===================================
function carregarProduto() {
  const id = getProdutoIdDaUrl();

  if (!id) {
    produtoContainer.style.display = "none";
    erroContainer.style.display = "block";
    return;
  }

  fetch("./assets/JSON/produtos.json")
    .then((res) => res.json())
    .then((data) => {
      // Procura o produto pelo ID
      const produto = data.find((p) => p.id === id);

      if (produto) {
        renderizarProdutoDetalhe(produto);
      } else {
        produtoContainer.style.display = "none";
        erroContainer.style.display = "block";
      }
    })
    .catch((err) => {
      console.error("Erro ao carregar ou processar JSON:", err);
      produtoContainer.style.display = "none";
      erroContainer.innerHTML =
        '<h2>Houve um erro no carregamento.</h2><p>Tente novamente mais tarde.</p><img class="img_nao_encontrado" src="/src/pagina_nao_encontrada.png"/>';
      erroContainer.style.display = "block";
    });
}

// ===================================
// 5. FUNÇÃO PARA CONFIGURAR A GALERIA (FINAL)
// ===================================
function setupGaleria(produto) {
  const mediaContainer = document.getElementById("media-principal-container");
  const primeiraMiniaturaContainer = document.querySelector(
    ".miniaturas-container"
  ); // A galeria só pode ser configurada se o container principal existir

  if (!mediaContainer) return; // --- 1. CONFIGURAÇÃO INICIAL (RENDERIZA A IMAGEM PRINCIPAL) ---
  const initialType = "image"; // Renderiza a imagem principal no container de mídia
  mediaContainer.innerHTML = createMediaElement(
    produto.imagem,
    initialType,
    produto.titulo
  ); // --- 2. CRIA E INSERE A MINIATURA DA IMAGEM PRINCIPAL --- // Isso garante que a imagem principal também possa ser clicada para voltar

  const primeiraMiniatura = document.createElement("img");
  primeiraMiniatura.src = produto.imagem;
  primeiraMiniatura.alt = "Principal";
  primeiraMiniatura.classList.add("miniatura", "active"); // Começa como ativa
  primeiraMiniatura.setAttribute("data-media-src", produto.imagem);
  primeiraMiniatura.setAttribute("data-media-type", initialType); // Garante que a miniatura da imagem principal é a primeira na lista de miniaturas

  primeiraMiniaturaContainer.prepend(primeiraMiniatura); // Re-seleciona todas as miniaturas, incluindo a recém-adicionada e a do vídeo (se existir)

  const todasMiniaturas = document.querySelectorAll(".miniatura"); // --- 3. EVENT LISTENERS PARA TROCA DE MÍDIA ---

  todasMiniaturas.forEach((miniatura) => {
    miniatura.addEventListener("click", function () {
      const novoSrc = this.getAttribute("data-media-src");
      const novoType = this.getAttribute("data-media-type"); // TROCA DE MÍDIA: Substitui todo o HTML (Garante a tag correta: <img> ou <video>)

      mediaContainer.innerHTML = createMediaElement(
        novoSrc,
        novoType,
        produto.titulo
      ); // DESTAQUE VISUAL

      todasMiniaturas.forEach((img) => img.classList.remove("active"));
      this.classList.add("active");
    });
  });
}

// Inicialização
carregarProduto();
