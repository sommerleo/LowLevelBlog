// ===== VALIDAÇÃO DOS FORMULÁRIOS (contato.html) =====
// O HTML já marca os campos com "required" e type="email". Este código usa
// essas mesmas regras (pela propriedade "validity" de cada campo), acrescenta
// as nossas e mostra os erros em vermelho, embaixo de cada campo.

const formNewsletter = document.getElementById("form-newsletter");
const formContato = document.getElementById("form-contato");

const TAMANHO_MINIMO_MENSAGEM = 10;


// ---------- MENSAGENS DE ERRO NA TELA ----------

// Cria (só na primeira vez) o parágrafo de erro de um campo.
function pegarElementoErro(campo) {
  const idErro = campo.id + "-erro";
  let erro = document.getElementById(idErro);
  if (!erro) {
    erro = document.createElement("p");
    erro.className = "erro-campo";
    erro.id = idErro;
    // No grupo de opções o erro fica dentro do <fieldset>; nos outros, logo depois do campo.
    if (campo.tagName === "FIELDSET") {
      campo.appendChild(erro);
    } else {
      campo.insertAdjacentElement("afterend", erro);
    }
  }
  return erro;
}

function mostrarErro(campo, mensagem) {
  const erro = pegarElementoErro(campo);
  erro.textContent = mensagem;
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", erro.id); // o leitor de tela lê o erro junto com o campo
}

function limparErro(campo) {
  const erro = document.getElementById(campo.id + "-erro");
  if (erro) {
    erro.textContent = "";
  }
  campo.removeAttribute("aria-invalid");
  campo.removeAttribute("aria-describedby");
}


// ---------- REGRAS DE VALIDAÇÃO ----------

// Devolve a mensagem de erro do campo, ou "" se ele estiver certo.
function mensagemDoCampo(campo) {
  const valor = campo.value.trim();

  if (campo.validity.valueMissing || valor === "") {
    if (campo.tagName === "SELECT") {
      return "Escolha um assunto.";
    }
    const rotulo = document.querySelector('label[for="' + campo.id + '"]').textContent;
    return "Preencha o campo " + rotulo + ".";
  }
  if (campo.type === "email" && campo.validity.typeMismatch) {
    return "Digite um e-mail válido, como voce@exemplo.com.";
  }
  if (campo.name === "nome" && valor.length < 2) {
    return "O nome precisa ter pelo menos 2 letras.";
  }
  if (campo.tagName === "TEXTAREA" && valor.length < TAMANHO_MINIMO_MENSAGEM) {
    return "A mensagem precisa ter pelo menos " + TAMANHO_MINIMO_MENSAGEM + " caracteres.";
  }
  return "";
}

function validarCampo(campo) {
  const mensagem = mensagemDoCampo(campo);
  if (mensagem) {
    mostrarErro(campo, mensagem);
    return false;
  }
  limparErro(campo);
  return true;
}

// Regra só nossa (o HTML não tem): marcar ao menos um tema de interesse.
function validarTemas(grupo) {
  const marcados = grupo.querySelectorAll('input[type="checkbox"]:checked');
  if (marcados.length === 0) {
    mostrarErro(grupo, "Escolha pelo menos um tema de interesse.");
    return false;
  }
  limparErro(grupo);
  return true;
}


// ---------- LIGANDO AS REGRAS AOS FORMULÁRIOS ----------

function configurarFormulario(form, grupoTemas, textoSucesso) {
  const campos = form.querySelectorAll("input:not([type='checkbox']), select, textarea");

  // Desliga os balões padrão do navegador: quem mostra os erros agora é o nosso código.
  // (Se o JavaScript estiver desligado, a validação nativa do HTML continua valendo.)
  form.noValidate = true;

  // Mensagem de sucesso, criada uma vez e reaproveitada.
  const sucesso = document.createElement("p");
  sucesso.className = "mensagem-sucesso";
  sucesso.setAttribute("role", "status");
  form.appendChild(sucesso);

  form.addEventListener("submit", function (evento) {
    // O site não tem servidor, então o envio é sempre tratado aqui.
    evento.preventDefault();
    sucesso.textContent = "";

    let primeiroErro = null;
    campos.forEach(function (campo) {
      if (!validarCampo(campo) && !primeiroErro) {
        primeiroErro = campo;
      }
    });
    if (grupoTemas && !validarTemas(grupoTemas) && !primeiroErro) {
      primeiroErro = grupoTemas.querySelector("input");
    }

    // Com erro: não envia e leva o cursor ao primeiro campo errado.
    if (primeiroErro) {
      primeiroErro.focus();
      return;
    }

    sucesso.textContent = textoSucesso;
    form.reset();
  });

  // Depois que um campo mostrou erro, ele é conferido de novo a cada alteração,
  // para o aviso vermelho sumir assim que o usuário corrigir.
  campos.forEach(function (campo) {
    campo.addEventListener("input", function () {
      if (campo.getAttribute("aria-invalid") === "true") {
        validarCampo(campo);
      }
    });
    campo.addEventListener("blur", function () {
      if (campo.value.trim() !== "") {
        validarCampo(campo);
      }
    });
  });

  if (grupoTemas) {
    grupoTemas.addEventListener("change", function () {
      if (grupoTemas.getAttribute("aria-invalid") === "true") {
        validarTemas(grupoTemas);
      }
    });
  }
}


// ---------- INÍCIO ----------
if (formNewsletter) {
  configurarFormulario(
    formNewsletter,
    document.getElementById("news-temas"),
    "Inscrição feita! Você vai receber um e-mail sempre que sair artigo novo."
  );
}

if (formContato) {
  configurarFormulario(
    formContato,
    null,
    "Mensagem enviada! Respondemos no e-mail informado assim que possível."
  );
}
