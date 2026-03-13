import { el } from '../utils.js';

let currentOverlay = null;

export function openModal(title, contentFn, actionsFn) {
  closeModal();

  const overlay = el('div', { className: 'modal-overlay' });
  const modal = el('div', { className: 'modal' });

  const header = el('div', { className: 'modal__header' },
    el('h3', { className: 'modal__title' }, title),
    el('button', { className: 'modal__close', onClick: closeModal }, '\u00D7')
  );
  modal.appendChild(header);

  const body = el('div', { className: 'modal__body' });
  if (contentFn) contentFn(body);
  modal.appendChild(body);

  if (actionsFn) {
    const actions = el('div', { className: 'modal__actions' });
    actionsFn(actions);
    modal.appendChild(actions);
  }

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  currentOverlay = overlay;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  requestAnimationFrame(() => overlay.classList.add('open'));

  return { overlay, modal, body };
}

export function closeModal() {
  if (currentOverlay) {
    currentOverlay.classList.remove('open');
    setTimeout(() => {
      currentOverlay?.remove();
      currentOverlay = null;
    }, 250);
  }
}
