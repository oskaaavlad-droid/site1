const CLOSE_DURATION_MS = 180;

export function initLegalModals() {
  const dialogs = new Map(
    [...document.querySelectorAll('[data-legal-dialog]')].map((dialog) => [
      dialog.dataset.legalDialog,
      dialog,
    ]),
  );
  if (!dialogs.size) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeDialog = null;
  let lastTrigger = null;
  let closeTimer;

  const setDocumentUrl = (key) => {
    const url = key
      ? `${window.location.pathname}${window.location.search}#legal-${key}`
      : `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', url);
  };

  const openDialog = (key, trigger = null, updateUrl = true) => {
    const nextDialog = dialogs.get(key);
    if (!nextDialog || activeDialog === nextDialog) return;

    clearTimeout(closeTimer);
    if (activeDialog?.open) {
      const previousDialog = activeDialog;
      activeDialog = null;
      previousDialog.classList.remove('is-visible');
      previousDialog.close();
    }

    // Keep the original page/chat trigger when navigating between documents.
    if (trigger && !trigger.closest('[data-legal-dialog]')) lastTrigger = trigger;
    else if (!activeDialog && !updateUrl) lastTrigger = null;
    activeDialog = nextDialog;
    root.classList.add('legal-modal-open');
    if (updateUrl) setDocumentUrl(key);

    nextDialog.showModal();
    nextDialog.querySelector('.legal-dialog__body').scrollTop = 0;
    if (reducedMotion.matches) {
      nextDialog.classList.add('is-visible');
    } else {
      requestAnimationFrame(() => {
        if (activeDialog === nextDialog) nextDialog.classList.add('is-visible');
      });
    }
    nextDialog.querySelector('.legal-dialog__close')?.focus({ preventScroll: true });
  };

  const closeDialog = (dialog = activeDialog, immediate = false) => {
    if (!dialog?.open) return;
    clearTimeout(closeTimer);
    dialog.classList.remove('is-visible');
    if (immediate || reducedMotion.matches) {
      dialog.close();
      return;
    }
    closeTimer = setTimeout(() => dialog.close(), CLOSE_DURATION_MS);
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-modal]');
    if (!trigger) return;
    const key = trigger.dataset.modal;
    if (!dialogs.has(key)) return;
    event.preventDefault();
    openDialog(key, trigger);
  });

  for (const dialog of dialogs.values()) {
    dialog.querySelector('.legal-dialog__close')?.addEventListener('click', () => closeDialog(dialog));

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });

    // Do not let the same Escape press also close the underlying chat.
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') event.stopPropagation();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const isOutside = event.clientX < bounds.left
        || event.clientX > bounds.right
        || event.clientY < bounds.top
        || event.clientY > bounds.bottom;
      if (isOutside) closeDialog(dialog);
    });

    dialog.addEventListener('close', () => {
      dialog.classList.remove('is-visible');
      if (activeDialog !== dialog) return;
      activeDialog = null;
      root.classList.remove('legal-modal-open');
      if (window.location.hash === `#legal-${dialog.dataset.legalDialog}`) setDocumentUrl(null);

      const targetIsAvailable = lastTrigger?.isConnected && !lastTrigger.closest('[inert]');
      if (targetIsAvailable) lastTrigger.focus({ preventScroll: true });
    });
  }

  const syncWithHash = () => {
    const key = window.location.hash.match(/^#legal-([a-z-]+)$/)?.[1];
    if (key && dialogs.has(key)) openDialog(key, null, false);
    else if (activeDialog) closeDialog(activeDialog, true);
  };

  window.addEventListener('hashchange', syncWithHash);
  syncWithHash();
}
