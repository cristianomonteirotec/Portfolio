'use strict';

// Bootstrap handles modals, navigation collapse and accordions.
document.getElementById('anoAtual').textContent = new Date().getFullYear();

const form = document.getElementById('formularioContacto');
const preparedMessage = document.getElementById('emailPreparado');
const result = document.getElementById('resultadoContacto');
const copyStatus = document.getElementById('estadoCopia');
const recipient = 'cristiano.monteiro.tec@gmail.com';

// Keep native HTML validation as a fallback when JavaScript is unavailable.
form.noValidate = true;
form.addEventListener('submit', (event) => {
  event.preventDefault();

  // Whitespace alone must never satisfy the name/message requirements.
  for (const id of ['nome', 'mensagem']) {
    const field = document.getElementById(id);
    field.value = field.value.trim();
  }
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    result.classList.add('d-none');
    form.querySelector(':invalid').focus();
    return;
  }

  const data = new FormData(form);
  const subject = `[Portefólio] ${data.get('assunto')}`;
  const message = `Olá, Cristiano!\n\n${data.get('mensagem')}\n\nDe: ${data.get('nome')}\nEmail: ${data.get('email')}`;
  preparedMessage.value = `Para: ${recipient}\nAssunto: ${subject}\n\n${message}`;
  copyStatus.textContent = '';
  result.classList.remove('d-none');

  // A mailto link prepares a real email, but cannot confirm delivery.
  // Keep the user's input and offer copy/manual fallback if no handler exists.
  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
});

document.getElementById('copiarMensagem').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(preparedMessage.value);
    copyStatus.textContent = 'Mensagem copiada. Cola-a na tua aplicação de email.';
  } catch {
    // Clipboard access may be unavailable on file:// or older browsers.
    if (window.bootstrap) {
      bootstrap.Collapse.getOrCreateInstance(document.getElementById('textoPreparado'), { toggle: false }).show();
    } else {
      document.getElementById('textoPreparado').classList.add('show');
    }
    preparedMessage.focus();
    preparedMessage.select();
    copyStatus.textContent = 'Selecionámos a mensagem. Usa Ctrl+C (ou Cmd+C) para a copiar.';
  }
});

// Close the mobile menu after navigating to a section.
document.querySelectorAll('#menuPrincipal a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    const menu = document.getElementById('menuPrincipal');
    const toggler = document.querySelector('.navbar-toggler');
    if (window.bootstrap && getComputedStyle(toggler).display !== 'none') {
      bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
    }
  });
});

// Keep filters available to keyboard and assistive technology users.
document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((item) => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    let visible = 0;
    document.querySelectorAll('.project-item').forEach((project) => {
      const show = button.dataset.filter === 'all' || button.dataset.filter === project.dataset.category;
      project.hidden = !show;
      if (show) visible++;
    });
    document.getElementById('estadoProjetos').textContent = visible === 1 ? '1 projeto apresentado.' : visible + ' projetos apresentados.';
  });
});
