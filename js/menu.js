// ===== MENU NO CELULAR =====
// Em telas pequenas os links do menu ficam numa linha só, que rola para o lado.
// Este código rola essa linha até o link da página atual, para ele ficar visível
// (senão, em "Contato" por exemplo, o link ativo começaria escondido à direita).

const listaMenu = document.querySelector(".menu-links");
const linkAtivo = document.querySelector(".menu-links .ativo");

function centralizarLinkAtivo() {
  const cabeTudo = listaMenu.scrollWidth <= listaMenu.clientWidth;
  if (cabeTudo) {
    return; // no computador os links cabem e não há o que rolar
  }

  // Distância do link até a borda esquerda da lista, menos metade do espaço que sobra.
  const distancia = linkAtivo.getBoundingClientRect().left - listaMenu.getBoundingClientRect().left;
  const sobra = listaMenu.clientWidth - linkAtivo.offsetWidth;
  listaMenu.scrollLeft += distancia - sobra / 2;
}

if (listaMenu && linkAtivo) {
  centralizarLinkAtivo();
}
