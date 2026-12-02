// ===== POMODORO DE LEITURA (páginas de artigo) =====
// Técnica Pomodoro: 25 minutos de leitura com foco e 5 minutos de pausa.
// O estado fica salvo no localStorage, então o cronômetro continua contando
// quando o leitor passa de um artigo para outro.

const DURACAO = {
  foco: 25 * 60 * 1000, // em milissegundos
  pausa: 5 * 60 * 1000
};
const CHAVE_POMODORO = "lowlevelblog-pomodoro";

const painel = document.getElementById("pomodoro");
const textoFase = document.getElementById("pomodoro-fase");
const textoTempo = document.getElementById("pomodoro-tempo");
const textoCiclos = document.getElementById("pomodoro-ciclos");
const textoAviso = document.getElementById("pomodoro-aviso");
const botaoIniciar = document.getElementById("pomodoro-iniciar");
const botaoZerar = document.getElementById("pomodoro-zerar");
const botaoMinimizar = document.getElementById("pomodoro-minimizar");

const tituloOriginal = document.title;

function estadoInicial() {
  return {
    fase: "foco",              // "foco" ou "pausa"
    rodando: false,
    fim: 0,                    // horário (Date.now) em que a fase termina, se estiver rodando
    restante: DURACAO.foco,    // tempo que falta, se estiver parado
    ciclos: 0,                 // quantos períodos de foco foram concluídos
    minimizado: false
  };
}

function carregarEstado() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_POMODORO));
    return salvo ? salvo : estadoInicial();
  } catch (erro) {
    return estadoInicial();
  }
}

function salvarEstado() {
  localStorage.setItem(CHAVE_POMODORO, JSON.stringify(estado));
}

let estado = carregarEstado();

// O tempo é calculado pela diferença de horários, e não somando 1 segundo a
// cada "tique": assim ele continua certo mesmo com a aba em segundo plano.
function tempoRestante() {
  if (estado.rodando) {
    return Math.max(0, estado.fim - Date.now());
  }
  return estado.restante;
}

// 90000 ms -> "01:30"
function formatar(ms) {
  const totalSegundos = Math.ceil(ms / 1000);
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return String(minutos).padStart(2, "0") + ":" + String(segundos).padStart(2, "0");
}

// Atualiza tudo o que aparece no painel a partir do estado.
function desenhar() {
  const tempo = formatar(tempoRestante());

  textoTempo.textContent = tempo;
  textoFase.textContent = estado.fase === "foco" ? "Foco na leitura" : "Pausa";
  textoCiclos.textContent = "Ciclos concluídos: " + estado.ciclos;
  botaoIniciar.textContent = estado.rodando ? "Pausar" : "Iniciar";

  painel.classList.toggle("em-pausa", estado.fase === "pausa");
  painel.classList.toggle("minimizado", estado.minimizado);
  botaoMinimizar.textContent = estado.minimizado ? "+" : "−";
  botaoMinimizar.setAttribute("aria-expanded", estado.minimizado ? "false" : "true");
  botaoMinimizar.setAttribute("aria-label", estado.minimizado ? "Expandir o pomodoro" : "Minimizar o pomodoro");

  // Com o cronômetro rodando, o tempo aparece também no título da aba.
  document.title = estado.rodando ? "(" + tempo + ") " + tituloOriginal : tituloOriginal;
}

// Quando o tempo acaba, troca de fase e espera o leitor iniciar a próxima.
function terminarFase() {
  if (estado.fase === "foco") {
    estado.ciclos++;
    estado.fase = "pausa";
    textoAviso.textContent = "Ciclo concluído! Hora de uma pausa de 5 minutos.";
  } else {
    estado.fase = "foco";
    textoAviso.textContent = "Pausa encerrada. Bora para mais 25 minutos de leitura?";
  }
  estado.rodando = false;
  estado.restante = DURACAO[estado.fase];
  salvarEstado();
}

function tique() {
  if (estado.rodando && tempoRestante() === 0) {
    terminarFase();
  }
  desenhar();
}

botaoIniciar.addEventListener("click", function () {
  if (estado.rodando) {
    // pausar: guarda quanto falta
    estado.restante = tempoRestante();
    estado.rodando = false;
  } else {
    // iniciar: calcula o horário em que a fase vai terminar
    estado.fim = Date.now() + estado.restante;
    estado.rodando = true;
    textoAviso.textContent = "";
  }
  salvarEstado();
  desenhar();
});

botaoZerar.addEventListener("click", function () {
  const minimizado = estado.minimizado;
  estado = estadoInicial();
  estado.minimizado = minimizado;
  textoAviso.textContent = "";
  salvarEstado();
  desenhar();
});

botaoMinimizar.addEventListener("click", function () {
  estado.minimizado = !estado.minimizado;
  salvarEstado();
  desenhar();
});

// Se o leitor tiver dois artigos abertos em abas, as duas ficam iguais.
window.addEventListener("storage", function (evento) {
  if (evento.key === CHAVE_POMODORO) {
    estado = carregarEstado();
    desenhar();
  }
});

// Sem JavaScript o painel não funcionaria, por isso ele começa escondido.
painel.hidden = false;
document.body.classList.add("tem-pomodoro");
tique();
setInterval(tique, 1000);
