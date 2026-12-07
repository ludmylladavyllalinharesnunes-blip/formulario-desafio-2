const form = document.getElementById("form-inscricao");

const campos = {
    nome: document.getElementById("nome"),
    nascimento: document.getElementById("nascimento"),
    cpf: document.getElementById("cpf"),
    sexo: document.getElementById("sexo"),
    email: document.getElementById("email"),
    telefone: document.getElementById("telefone"),
    termos: document.getElementById("termos")
};

const modalSucesso = document.getElementById("modal-sucesso");
const modalDescricao = document.getElementById("modal-descricao");
const btnFecharModal = document.getElementById("btn-fechar-modal");

// Histórico em memória caso você queira consultar no console depois (ex.: window.inscricoes)
const historicoInscricoes = [];
window.inscricoes = historicoInscricoes;

campos.cpf.addEventListener("input", () => {
    let valor = campos.cpf.value.replace(/\D/g, "").slice(0, 11);
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    campos.cpf.value = valor;
});

campos.telefone.addEventListener("input", () => {
    let valor = campos.telefone.value.replace(/\D/g, "").slice(0, 11);
    if (valor.length <= 10) {
        valor = valor.replace(/(\d{2})(\d)/, "($1) $2");
        valor = valor.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
    } else {
        valor = valor.replace(/(\d{2})(\d)/, "($1) $2");
        valor = valor.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
    }
    campos.telefone.value = valor;
});

// Limpa o erro visual assim que o usuário começa a corrigir o campo
Object.values(campos).forEach((campo) => {
    const evento = campo.type === "checkbox" || campo.tagName === "SELECT" || campo.type === "date"
        ? "change"
        : "input";
    campo.addEventListener(evento, () => removerErro(campo));
});

function cpfValido(cpfFormatado) {
    const cpf = cpfFormatado.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += Number(cpf[i]) * (10 - i);
    }
    let digito1 = 11 - (soma % 11);
    if (digito1 >= 10) digito1 = 0;
    if (digito1 !== Number(cpf[9])) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += Number(cpf[i]) * (11 - i);
    }
    let digito2 = 11 - (soma % 11);
    if (digito2 >= 10) digito2 = 0;
    return digito2 === Number(cpf[10]);
}

function calcularIdade(dataStr) {
    const [ano, mes, dia] = dataStr.split("-").map(Number);
    const hoje = new Date();
    let idade = hoje.getFullYear() - ano;
    const mesAtual = hoje.getMonth() + 1;

    if (mesAtual < mes || (mesAtual === mes && hoje.getDate() < dia)) {
        idade--;
    }
    return idade;
}

function mostrarErro(elemento, mensagem) {
    removerErro(elemento);

    const erro = document.createElement("span");
    erro.textContent = mensagem;
    erro.dataset.erroPara = elemento.id;
    erro.className = elemento.type === "checkbox"
        ? "mensagem-erro-checkbox"
        : "mensagem-erro";

    if (elemento.type !== "checkbox") {
        elemento.classList.add("campo-erro");
    }

    const alvoInsercao = elemento.type === "checkbox" ? elemento.parentElement : elemento;
    alvoInsercao.insertAdjacentElement("afterend", erro);
}

function removerErro(elemento) {
    elemento.classList.remove("campo-erro");
    const alvoBusca = elemento.type === "checkbox" ? elemento.parentElement : elemento;
    const proximo = alvoBusca.nextElementSibling;
    if (proximo && proximo.dataset.erroPara === elemento.id) {
        proximo.remove();
    }
}

function limparTodosErros() {
    Object.values(campos).forEach(removerErro);
}

function validarFormulario() {
    let valido = true;
    limparTodosErros();

    const nomeTrim = campos.nome.value.trim();
    const partesNome = nomeTrim.split(/\s+/).filter(Boolean);
    if (!nomeTrim) {
        mostrarErro(campos.nome, "Informe seu nome completo (ex.: Maria Silva).");
        valido = false;
    } else if (partesNome.length < 2 || nomeTrim.length < 5) {
        mostrarErro(campos.nome, "Digite seu nome e sobrenome completos, sem abreviações.");
        valido = false;
    } else if (!/^[A-Za-zÀ-ÿ\s']+$/.test(nomeTrim)) {
        mostrarErro(campos.nome, "Use apenas letras e espaços no nome (sem números ou símbolos).");
        valido = false;
    }

    const nascValor = campos.nascimento.value;
    if (!nascValor) {
        mostrarErro(campos.nascimento, "Selecione sua data de nascimento (ex.: 15/08/1998).");
        valido = false;
    } else {
        const idade = calcularIdade(nascValor);
        const ano = Number(nascValor.split("-")[0]);
        if (ano < 1900 || idade < 0) {
            mostrarErro(campos.nascimento, "Verifique o ano digitado: a data não pode estar no futuro nem antes de 1900.");
            valido = false;
        } else if (idade < 14) {
            mostrarErro(campos.nascimento, "É necessário ter pelo menos 14 anos para realizar a inscrição.");
            valido = false;
        }
    }

    const cpfDigitos = campos.cpf.value.replace(/\D/g, "");
    if (!cpfDigitos) {
        mostrarErro(campos.cpf, "Digite seu CPF no formato 000.000.000-00.");
        valido = false;
    } else if (cpfDigitos.length !== 11 || !cpfValido(campos.cpf.value)) {
        mostrarErro(campos.cpf, "CPF inválido. Confira os 11 dígitos e tente novamente.");
        valido = false;
    }

    if (!campos.sexo.value) {
        mostrarErro(campos.sexo, "Escolha uma opção na lista (ou selecione 'Prefiro não informar').");
        valido = false;
    }

    const emailTrim = campos.email.value.trim();
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailTrim) {
        mostrarErro(campos.email, "Informe um e-mail válido, como seuemail@exemplo.com.");
        valido = false;
    } else if (!regexEmail.test(emailTrim)) {
        mostrarErro(campos.email, "Formato de e-mail inválido. Inclua '@' e o domínio (ex.: nome@gmail.com).");
        valido = false;
    }

    const telDigitos = campos.telefone.value.replace(/\D/g, "");
    if (!telDigitos) {
        mostrarErro(campos.telefone, "Informe seu telefone com DDD, ex.: (98) 99999-9999.");
        valido = false;
    } else if (telDigitos.length < 10 || telDigitos.length > 11) {
        mostrarErro(campos.telefone, "Telefone incompleto. Digite DDD + 8 ou 9 dígitos (ex.: (98) 99999-9999).");
        valido = false;
    }

    if (!campos.termos.checked) {
        mostrarErro(campos.termos, "Marque a caixa acima para aceitar os termos e condições.");
        valido = false;
    }

    return valido;
}

function obterDadosFormulario() {
    return {
        nome: campos.nome.value.trim(),
        nascimento: campos.nascimento.value,
        idade: calcularIdade(campos.nascimento.value),
        cpf: campos.cpf.value,
        cpfSomenteNumeros: campos.cpf.value.replace(/\D/g, ""),
        sexo: campos.sexo.value,
        email: campos.email.value.trim().toLowerCase(),
        telefone: campos.telefone.value,
        telefoneSomenteNumeros: campos.telefone.value.replace(/\D/g, ""),
        termosAceitos: campos.termos.checked,
        enviadoEm: new Date().toLocaleString("pt-BR")
    };
}

function exibirDadosNoConsole(dados) {
    console.group("Dados da inscrição enviada");
    console.log("Objeto completo:", dados);
    console.table({
        Nome: dados.nome,
        Nascimento: dados.nascimento,
        Idade: dados.idade,
        CPF: dados.cpf,
        Sexo: dados.sexo,
        Email: dados.email,
        Telefone: dados.telefone,
        Termos: dados.termosAceitos
    });
    console.groupEnd();
}

function abrirModalSucesso() {
    const primeiroNome = campos.nome.value.trim().split(/\s+/)[0];
    modalDescricao.textContent = `Parabéns, ${primeiroNome}! Sua inscrição foi realizada com sucesso.`;
    modalSucesso.hidden = false;
    btnFecharModal.focus();
}

function fecharModalSucesso() {
    modalSucesso.hidden = true;
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (validarFormulario()) {
        const dados = obterDadosFormulario();
        historicoInscricoes.push(dados);
        exibirDadosNoConsole(dados);

        abrirModalSucesso();
        form.reset();
    } else {
        const primeiroErro = form.querySelector(".campo-erro") ||
            (!campos.termos.checked ? campos.termos : null);
        if (primeiroErro) primeiroErro.focus();
    }
});

form.addEventListener("reset", () => {
    setTimeout(limparTodosErros, 0);
});

btnFecharModal.addEventListener("click", fecharModalSucesso);

modalSucesso.addEventListener("click", (event) => {
    if (event.target === modalSucesso) {
        fecharModalSucesso();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalSucesso.hidden) {
        fecharModalSucesso();
    }
});""