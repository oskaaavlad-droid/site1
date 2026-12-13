const TELEGRAM_URL = 'https://t.me/ubilart';

export function initChat() {
  const fab = document.querySelector('.chat-fab');
  const panel = document.querySelector('#chat-panel');
  const closeButton = panel?.querySelector('.chat-panel__close');
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#chat-input');
  const messages = document.querySelector('#chat-messages');
  const consent = document.querySelector('#chat-consent');
  const consentBox = document.querySelector('#chat-consent-box');

  if (!fab || !panel || !closeButton || !form || !input || !messages || !consent || !consentBox) return;

  consent.addEventListener('invalid', () => consentBox.classList.add('is-invalid'));
  consent.addEventListener('change', () => consentBox.classList.remove('is-invalid'));

  let isOpen = false;
  let focusTimer;

  const openChat = () => {
    isOpen = true;
    panel.inert = false;
    panel.setAttribute('aria-hidden', 'false');
    panel.classList.add('is-open');
    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', 'Закрыть чат');
    clearTimeout(focusTimer);
    focusTimer = setTimeout(() => input.focus(), 220);
  };

  const closeChat = (returnFocus = true) => {
    isOpen = false;
    clearTimeout(focusTimer);
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', 'Открыть чат');
    if (returnFocus) fab.focus({ preventScroll: true });
  };

  const appendMessage = (text, type) => {
    const message = document.createElement('div');
    message.className = `chat-message chat-message--${type}`;
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  };

  fab.addEventListener('click', () => {
    if (isOpen) closeChat(false);
    else openChat();
  });
  closeButton.addEventListener('click', () => closeChat());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) closeChat();
  });

  document.addEventListener('pointerdown', (event) => {
    const legalDialogIsOpen = document.querySelector('[data-legal-dialog][open]');
    if (isOpen && !legalDialogIsOpen && !panel.contains(event.target) && !fab.contains(event.target)) {
      closeChat(false);
    }
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      return;
    }
    if (!consent.checked) {
      consentBox.classList.add('is-invalid');
      consent.focus();
      return;
    }

    appendMessage(text, 'user');
    const telegramDraft = `${TELEGRAM_URL}?text=${encodeURIComponent(text)}`;
    const reply = appendMessage('Сообщение подготовлено для Telegram. ', 'studio');
    const link = document.createElement('a');
    link.href = telegramDraft;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Открыть чат в Telegram';
    reply.append(link);

    input.value = '';
    input.focus();
    window.open(telegramDraft, '_blank', 'noopener,noreferrer');
  });
}
