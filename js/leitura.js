// ===== RECURSOS DE LEITURA (páginas de artigo) =====
// 1. Tempo estimado de leitura, calculado pelo número de palavras.
// 2. Barra de progresso que acompanha a rolagem da página.
// 3. Índice do artigo, gerado a partir dos títulos <h2>.

const PALAVRAS_POR_MINUTO = 200; // velocidade média de leitura em português

const corpoArtigo = document.querySelector(".corpo-artigo");


// ---------- 1. TEMPO DE LEITURA ----------
function calcularTempoLeitura() {
  // Conta só o texto do artigo: as fontes no fim não entram na conta.
  let texto = "";
  corpoArtigo.querySelectorAll("section").forEach(function (secao) {
    texto += " " + secao.textContent;
  });

  // Separa o texto nos espaços e descarta os pedaços vazios.
  const palavras = texto.split(/\s+/).filter(function (palavra) {
    return palavra !== "";
  });
  const minutos = Math.max(1, Math.ceil(palavras.length / PALAVRAS_POR_MINUTO));

  const meta = document.querySelector(".artigo-meta");
  const tempo = document.createElement("span");
  tempo.className = "tempo-leitura";
  tempo.textContent = " · " + minutos + " min de leitura (" + palavras.length + " palavras)";
  meta.appendChild(tempo);
}


// ---------- 2. BARRA DE PROGRESSO ----------
const barraProgresso = document.createElement("div");
barraProgresso.className = "barra-progresso";
barraProgresso.setAttribute("aria-hidden", "true"); // é só visual
document.body.prepend(barraProgresso);

function atualizarProgresso() {
  // Quanto dá para rolar no total, e quanto já foi rolado.
  const totalRolavel = document.documentElement.scrollHeight - window.innerHeight;
  const porcentagem = totalRolavel > 0 ? (window.scrollY / totalRolavel) * 100 : 100;
  barraProgresso.style.width = Math.min(100, porcentagem) + "%";
}


// ---------- 3. ÍNDICE DO ARTIGO ----------
// "Em série é AND, em paralelo é OR" -> "em-serie-e-and-em-paralelo-e-or"
function gerarId(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // tira os acentos
    .replace(/[^a-z0-9]+/g, "-")     // o que não for letra ou número vira hífen
    .replace(/^-+|-+$/g, "");        // tira hífens das pontas
}

function criarIndice() {
  const titulos = corpoArtigo.querySelectorAll("h2");
  if (titulos.length < 2) {
    return; // índice com um item só não ajuda
  }

  const indice = document.createElement("nav");
  indice.className = "indice-artigo";
  indice.setAttribute("aria-label", "Índice do artigo");

  const cabecalho = document.createElement("p");
  cabecalho.className = "indice-titulo";
  cabecalho.textContent = "Neste artigo";
  indice.appendChild(cabecalho);

  const lista = document.createElement("ol");
  titulos.forEach(function (titulo) {
    // Cada <h2> ganha um id, para o link do índice saber para onde ir.
    if (!titulo.id) {
      titulo.id = gerarId(titulo.textContent);
    }

    const link = document.createElement("a");
    link.href = "#" + titulo.id;
    link.textContent = titulo.textContent;

    const item = document.createElement("li");
    item.appendChild(link);
    lista.appendChild(item);
  });
  indice.appendChild(lista);

  // O índice entra logo antes da primeira seção do texto (depois da foto de capa).
  const primeiraSecao = corpoArtigo.querySelector("section");
  corpoArtigo.insertBefore(indice, primeiraSecao);
}


// ---------- INÍCIO ----------
if (corpoArtigo) {
  calcularTempoLeitura();
  criarIndice();
  atualizarProgresso();
  window.addEventListener("scroll", atualizarProgresso, { passive: true });
  window.addEventListener("resize", atualizarProgresso);
}
