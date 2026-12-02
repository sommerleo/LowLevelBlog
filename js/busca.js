// ===== BUSCA E FILTRO DE ARTIGOS (artigos.html) =====
// O usuário digita parte do título e/ou escolhe uma categoria; os artigos que
// não combinam são escondidos com o atributo "hidden".

// As quatro categorias do blog (as mesmas da página categorias.html).
const CATEGORIAS = ["STM32", "Linguagem C", "IoT", "Componentes"];

const filtro = document.getElementById("filtro-artigos");
const campoBusca = document.getElementById("busca-artigos");
const grupoCategorias = document.getElementById("filtro-categorias");
const resultado = document.getElementById("resultado-busca");
const semResultados = document.getElementById("sem-resultados");
const artigos = document.querySelectorAll(".lista-artigos .item-artigo");

let categoriaEscolhida = "todas";

// Deixa o texto em minúsculas e sem acentos, para "eletronica"
// encontrar "eletrônica" e "IOT" encontrar "IoT".
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

// Cria um botão de filtro e o coloca na página (manipulação do DOM).
function criarBotaoCategoria(nome, valor) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "filtro-botao";
  botao.textContent = nome;
  botao.dataset.categoria = valor;
  botao.setAttribute("aria-pressed", valor === categoriaEscolhida ? "true" : "false");
  grupoCategorias.appendChild(botao);
}

// Cria o botão "Todas" e um botão para cada categoria.
function montarBotoesCategoria() {
  criarBotaoCategoria("Todas", "todas");
  CATEGORIAS.forEach(function (nome) {
    criarBotaoCategoria(nome, nome);
  });
}

function filtrarArtigos() {
  const termo = normalizar(campoBusca.value.trim());
  let visiveis = 0;

  artigos.forEach(function (artigo) {
    const categoria = artigo.querySelector(".categoria").textContent.trim();
    const titulo = normalizar(artigo.querySelector("h3").textContent);

    const combinaCategoria = categoriaEscolhida === "todas" || categoria === categoriaEscolhida;
    const combinaTermo = termo === "" || titulo.includes(termo);

    artigo.hidden = !(combinaCategoria && combinaTermo);
    if (!artigo.hidden) {
      visiveis++;
    }
  });

  // Texto de resultado, no singular ou no plural.
  if (visiveis === artigos.length) {
    resultado.textContent = "Mostrando todos os " + artigos.length + " artigos.";
  } else if (visiveis === 1) {
    resultado.textContent = "1 artigo encontrado.";
  } else {
    resultado.textContent = visiveis + " artigos encontrados.";
  }

  semResultados.hidden = visiveis > 0;
}

// "input" dispara a cada tecla, então a lista filtra enquanto o usuário digita.
campoBusca.addEventListener("input", filtrarArtigos);

// Um único ouvinte no grupo atende todos os botões (delegação de eventos).
grupoCategorias.addEventListener("click", function (evento) {
  const botao = evento.target.closest(".filtro-botao");
  if (!botao) {
    return;
  }

  categoriaEscolhida = botao.dataset.categoria;
  grupoCategorias.querySelectorAll(".filtro-botao").forEach(function (b) {
    b.setAttribute("aria-pressed", b === botao ? "true" : "false");
  });
  filtrarArtigos();
});

// Sem JavaScript a busca não funcionaria, por isso ela começa escondida.
montarBotoesCategoria();
filtro.hidden = false;
filtrarArtigos();
