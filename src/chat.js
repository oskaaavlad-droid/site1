// Keep the existing contact until the new Ubilart Telegram username is provided.
const TELEGRAM_URL = 'https://t.me/RytonStudio';

export function initChat() {
  const fab = document.querySelector('.chat-fab');
  const panel = document.querySelector('#chat-panel');
  const closeButton = panel?.querySelector('.chat-panel__close');
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#chat-input');
  const messages = document.querySelector('#chat-messages');

  if (!fab || !panel || !closeButton || !form || !input || !messages) return;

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
    if (isOpen && !panel.contains(event.target) && !fab.contains(event.target)) {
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
