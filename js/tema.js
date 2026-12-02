// ===== MODO CLARO / ESCURO =====
// Este arquivo é carregado no <head>, sem "defer", de propósito: assim o tema
// é aplicado antes da página aparecer e ela não "pisca" no tema errado.
// A escolha do usuário fica salva no localStorage e vale para todas as páginas.

const CHAVE_TEMA = "lowlevelblog-tema";

// Tema inicial: o que o usuário escolheu antes; se nunca escolheu,
// segue a preferência do sistema operacional.
function temaInicial() {
  const salvo = localStorage.getItem(CHAVE_TEMA);
  if (salvo === "claro" || salvo === "escuro") {
    return salvo;
  }
  const sistemaEscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return sistemaEscuro ? "escuro" : "claro";
}

// Coloca data-tema="claro" ou "escuro" na tag <html>; o CSS faz o resto.
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-tema", tema);
}

aplicarTema(temaInicial());

// O botão só existe depois que o HTML do <body> foi lido.
document.addEventListener("DOMContentLoaded", function () {
  const botao = document.getElementById("botao-tema");
  if (!botao) {
    return;
  }

  // Ícone e descrição mostram o que acontece ao clicar.
  function atualizarBotao() {
    const escuro = document.documentElement.getAttribute("data-tema") === "escuro";
    botao.textContent = escuro ? "☀" : "☾";
    const descricao = escuro ? "Ativar modo claro" : "Ativar modo escuro";
    botao.setAttribute("aria-label", descricao);
    botao.title = descricao;
  }

  botao.addEventListener("click", function () {
    const atual = document.documentElement.getAttribute("data-tema");
    const novo = atual === "escuro" ? "claro" : "escuro";
    aplicarTema(novo);
    localStorage.setItem(CHAVE_TEMA, novo);
    atualizarBotao();

    // Avisa outros scripts (ex.: o gráfico de categorias) que o tema mudou.
    document.dispatchEvent(new CustomEvent("temaalterado", { detail: novo }));
  });

  // Sem JavaScript o botão não funcionaria, por isso ele começa escondido.
  botao.hidden = false;
  atualizarBotao();
});
