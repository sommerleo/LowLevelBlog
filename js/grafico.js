// ===== GRÁFICO DE ARTIGOS POR CATEGORIA (categorias.html) =====
// Usa a biblioteca Chart.js (carregada antes deste arquivo, pelo CDN).
// Os números não ficam escritos aqui: o código conta os cards de cada seção
// da própria página, então o gráfico se atualiza quando um artigo é adicionado.

const canvasGrafico = document.getElementById("grafico-categorias");
const avisoGrafico = document.getElementById("grafico-aviso");

// Lê as seções de categoria da página: nome (título), id (para o link) e total de artigos.
function contarArtigosPorCategoria() {
  const dados = { nomes: [], ids: [], totais: [] };
  document.querySelectorAll("main section.secao[id]").forEach(function (secao) {
    dados.nomes.push(secao.querySelector("h2").textContent.trim());
    dados.ids.push(secao.id);
    dados.totais.push(secao.querySelectorAll(".card-artigo").length);
  });
  return dados;
}

// "1 artigo" / "3 artigos"
function textoArtigos(total) {
  return total + (total === 1 ? " artigo" : " artigos");
}

// As cores vêm das variáveis do CSS, então acompanham o modo claro/escuro.
function lerCores() {
  const estilo = getComputedStyle(document.documentElement);
  return {
    barra: estilo.getPropertyValue("--cor-grafico").trim(),
    texto: estilo.getPropertyValue("--cor-texto-suave").trim(),
    grade: estilo.getPropertyValue("--cor-borda").trim()
  };
}

function criarGrafico() {
  const dados = contarArtigosPorCategoria();
  const cores = lerCores();

  // Texto alternativo com todos os valores, para leitores de tela.
  const resumo = dados.nomes.map(function (nome, i) {
    return nome + ": " + textoArtigos(dados.totais[i]);
  });
  canvasGrafico.setAttribute("aria-label", "Gráfico de barras com os artigos por categoria. " + resumo.join("; ") + ".");

  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;

  const grafico = new Chart(canvasGrafico, {
    type: "bar",
    data: {
      labels: dados.nomes,
      datasets: [{
        label: "Artigos",
        data: dados.totais,
        backgroundColor: cores.barra,
        borderRadius: 4,
        maxBarThickness: 56
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }, // uma série só: o título da seção já diz o que é
        tooltip: {
          callbacks: {
            label: function (contexto) {
              return textoArtigos(contexto.parsed.y);
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: cores.texto }
        },
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, precision: 0, color: cores.texto },
          grid: { color: cores.grade },
          border: { display: false }
        }
      },
      // Clicar numa barra leva até a seção daquela categoria.
      onClick: function (evento, barras) {
        if (barras.length > 0) {
          location.hash = dados.ids[barras[0].index];
        }
      },
      onHover: function (evento, barras) {
        canvasGrafico.style.cursor = barras.length > 0 ? "pointer" : "default";
      }
    }
  });

  // Quando o usuário troca o tema (js/tema.js), o gráfico troca as cores.
  document.addEventListener("temaalterado", function () {
    const novas = lerCores();
    grafico.data.datasets[0].backgroundColor = novas.barra;
    grafico.options.scales.x.ticks.color = novas.texto;
    grafico.options.scales.y.ticks.color = novas.texto;
    grafico.options.scales.y.grid.color = novas.grade;
    grafico.update();
  });
}

// Tratamento de erro: se o CDN do Chart.js não carregar (ex.: sem internet),
// mostra um aviso no lugar do gráfico em vez de quebrar a página.
if (typeof Chart === "undefined") {
  canvasGrafico.hidden = true;
  avisoGrafico.hidden = false;
} else {
  criarGrafico();
}
