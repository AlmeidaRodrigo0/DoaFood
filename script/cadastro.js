/* =============================================================
   1. INICIALIZAÇÃO (aguarda o DOM estar pronto)
============================================================= */
document.addEventListener('DOMContentLoaded', () => {
  inicializarMascaras();
  inicializarToggleSenha();
  inicializarForcaSenha();
  inicializarValidacaoFormulario();
});

/* =============================================================
   2. MÁSCARAS DE INPUT
============================================================= */
function inicializarMascaras() {
  const campoCPF      = document.getElementById('cpf');
  const campoTelefone = document.getElementById('telefone');

  if (campoCPF) {
    campoCPF.addEventListener('input', () => {
      campoCPF.value = mascaraCPF(campoCPF.value);
    });
  }

  if (campoTelefone) {
    campoTelefone.addEventListener('input', () => {
      campoTelefone.value = mascaraTelefone(campoTelefone.value);
    });
  }
}

/** Formata string como CPF: 000.000.000-00 */
function mascaraCPF(valor) {
  const nums = valor.replace(/\D/g, '').slice(0, 11);
  return nums
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

/** Formata string como telefone: (00) 00000-0000 */
function mascaraTelefone(valor) {
  const nums = valor.replace(/\D/g, '').slice(0, 11);
  if (nums.length <= 10) {
    return nums
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return nums
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

/* =============================================================
   3. TOGGLE DE VISIBILIDADE DE SENHA
============================================================= */
function inicializarToggleSenha() {
  const botoes = document.querySelectorAll('.toggle-password');

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      const targetId = botao.dataset.target;
      const campo    = document.getElementById(targetId);
      const icone    = botao.querySelector('i');

      if (!campo) return;

      // Alterna entre text e password
      const ehSenha = campo.type === 'password';
      campo.type    = ehSenha ? 'text' : 'password';

      // Troca o ícone
      icone.className = ehSenha ? 'ph ph-eye-slash' : 'ph ph-eye';
    });
  });
}

/* =============================================================
   4. INDICADOR DE FORÇA DE SENHA
============================================================= */
function inicializarForcaSenha() {
  const campoSenha  = document.getElementById('senha');
  const barraFill   = document.getElementById('strengthFill');

  if (!campoSenha || !barraFill) return;

  campoSenha.addEventListener('input', () => {
    const forca = calcularForcaSenha(campoSenha.value);
    atualizarBarra(forca, barraFill);
  });
}

/**
 * Retorna um objeto { nivel, cor, largura } baseado na força da senha.
 * @param {string} senha
 */
function calcularForcaSenha(senha) {
  let pontos = 0;

  if (senha.length >= 8)                    pontos++; // comprimento mínimo
  if (senha.length >= 12)                   pontos++; // comprimento bom
  if (/[A-Z]/.test(senha))                  pontos++; // maiúscula
  if (/[0-9]/.test(senha))                  pontos++; // número
  if (/[^A-Za-z0-9]/.test(senha))           pontos++; // símbolo

  if (pontos <= 1) return { cor: '#c62828', largura: '20%'  }; // fraca
  if (pontos <= 3) return { cor: '#f57c00', largura: '55%'  }; // média
  return             { cor: '#2e7d32', largura: '100%' };       // forte
}

function atualizarBarra(forca, barra) {
  barra.style.width      = forca.largura;
  barra.style.background = forca.cor;
}

/* =============================================================
   5. VALIDAÇÃO DO FORMULÁRIO
============================================================= */
function inicializarValidacaoFormulario() {
  const form = document.getElementById('formCadastro');
  if (!form) return;

  form.addEventListener('submit', (evento) => {
    evento.preventDefault(); // impede o envio nativo

    const valido = validarTodosCampos(form);

    if (valido) {
      enviarFormulario(form);
    }
  });

  // Validação em tempo real ao sair de cada campo
  const inputs = form.querySelectorAll('input');
  inputs.forEach((input) => {
    input.addEventListener('blur', () => validarCampo(input));
    input.addEventListener('input', () => {
      // Remove o erro assim que o usuário começa a corrigir
      if (input.classList.contains('invalid')) {
        limparErro(input);
      }
    });
  });
}

/**
 * Valida todos os campos do formulário.
 * @returns {boolean} true se tudo válido
 */
function validarTodosCampos(form) {
  let tudo_valido = true;

  // Campos de texto / e-mail / senha
  const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="tel"]');
  inputs.forEach((input) => {
    if (!validarCampo(input)) tudo_valido = false;
  });

  // Radio group (tipo de conta)
  const radiosSelecionados = form.querySelectorAll('input[name="tipoConta"]:checked');
  if (radiosSelecionados.length === 0) {
    exibirErroRadio(form, 'tipoConta', 'Selecione um tipo de conta.');
    tudo_valido = false;
  }

  // Checkbox de termos
  const checkTermos = document.getElementById('aceitarTermos');
  if (checkTermos && !checkTermos.checked) {
    exibirErroCampo(checkTermos, 'Você precisa aceitar os termos para continuar.');
    tudo_valido = false;
  }

  return tudo_valido;
}

/**
 * Valida um campo individual e exibe/limpa a mensagem de erro.
 * @param {HTMLInputElement} campo
 * @returns {boolean}
 */
function validarCampo(campo) {
  const valor = campo.value.trim();

  // Campos obrigatórios vazios
  if (campo.required && valor === '') {
    exibirErroCampo(campo, 'Este campo é obrigatório.');
    return false;
  }

  // Validações específicas por campo
  switch (campo.id) {
    case 'email':
      if (!validarEmail(valor)) {
        exibirErroCampo(campo, 'Digite um e-mail válido.');
        return false;
      }
      break;

    case 'cpf':
      if (valor && !validarCPFFormato(valor)) {
        exibirErroCampo(campo, 'CPF inválido. Use o formato 000.000.000-00.');
        return false;
      }
      break;

    case 'senha':
      if (valor.length > 0 && valor.length < 8) {
        exibirErroCampo(campo, 'A senha deve ter no mínimo 8 caracteres.');
        return false;
      }
      break;

    case 'confirmarSenha': {
      const senha = document.getElementById('senha')?.value;
      if (valor !== senha) {
        exibirErroCampo(campo, 'As senhas não coincidem.');
        return false;
      }
      break;
    }
  }

  limparErro(campo);
  return true;
}

/* --- Helpers de validação --- */

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validarCPFFormato(cpf) {
  return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf);
}

/* --- Exibição de erros --- */

function exibirErroCampo(campo, mensagem) {
  campo.classList.add('invalid');
  campo.setAttribute('aria-invalid', 'true');

  const grupoCampo = campo.closest('.field-group');
  if (grupoCampo) {
    const span = grupoCampo.querySelector('.field-error');
    if (span) span.textContent = mensagem;
  }
}

function exibirErroRadio(form, nome, mensagem) {
  const radioGroup = form.querySelector(`[name="${nome}"]`)?.closest('.field-group');
  if (radioGroup) {
    const span = radioGroup.querySelector('.field-error');
    if (span) span.textContent = mensagem;
  }
}

function limparErro(campo) {
  campo.classList.remove('invalid');
  campo.removeAttribute('aria-invalid');

  const grupoCampo = campo.closest('.field-group');
  if (grupoCampo) {
    const span = grupoCampo.querySelector('.field-error');
    if (span) span.textContent = '';
  }
}

/* =============================================================
   6. ENVIO DO FORMULÁRIO (simulado)
============================================================= */
function enviarFormulario(form) {
  const btn = document.getElementById('btnCadastrar');

  // Estado de carregamento
  btn.disabled     = true;
  btn.innerHTML    = '<i class="ph ph-spinner"></i> Cadastrando…';

  // Simula chamada à API (substituir por fetch real)
  setTimeout(() => {
    btn.innerHTML = '<i class="ph ph-check-circle"></i> Conta criada!';
    btn.style.background = '#2e7d32';

    // Redireciona após 1,5s
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  }, 1800);
}
