import { getState, updateState } from '../state.js';
import { el } from '../utils.js';
import { navigate } from '../router.js';
import { renderSwipeConfirm } from '../components/swipe-confirm.js';
import { showToast } from '../components/toast.js';

const etiquetteRules = [
  {
    title: 'Be Respectful & Kind',
    desc: 'Treat volunteers with courtesy. They are giving their time freely to help you.'
  },
  {
    title: 'Provide Safe Access',
    desc: 'Ensure the lawn area is clear of debris, pet waste, and obstacles before the scheduled visit.'
  },
  {
    title: 'Communicate Clearly',
    desc: 'Share any special instructions, hazards, or preferences ahead of time through the platform.'
  },
  {
    title: 'Honor Scheduled Times',
    desc: 'Cancel or reschedule at least 24 hours in advance. Repeated no-shows affect your score.'
  },
  {
    title: 'No Scope Creep',
    desc: 'Volunteers are here for lawn mowing only. Do not request additional labor beyond the agreed task.'
  },
  {
    title: 'Offer Water, Not Payment',
    desc: 'This is a free volunteer service. You may offer water or shade, but never cash or payment.'
  }
];

export function render(container, params) {
  const state = getState();
  const client = state.clients[params.clientId];
  if (!client) {
    container.appendChild(el('div', { className: 'page empty-state' },
      el('div', { className: 'empty-state__text' }, 'Client not found')
    ));
    return;
  }

  const status = state.etiquetteStatus[params.clientId];
  if (status && status.confirmed) {
    // Already confirmed
    const page = el('div', { className: 'page' });
    page.appendChild(el('div', { className: 'empty-state' },
      el('div', { className: 'etiquette-success__icon' }, '\u2713'),
      el('div', { className: 'empty-state__text' }, 'Etiquette Agreement Confirmed'),
      el('p', { style: { color: '#757575', marginBottom: '16px' } },
        `${client.name} confirmed on ${new Date(status.confirmedAt).toLocaleDateString()}`
      ),
      el('button', { className: 'btn btn--primary', onClick: () => history.back() }, 'Go Back')
    ));
    container.appendChild(page);
    return;
  }

  // Full-screen overlay
  const overlay = el('div', { className: 'etiquette-overlay' });
  const card = el('div', { className: 'etiquette-card' });

  card.appendChild(el('h1', { className: 'etiquette-card__title' }, 'Community Etiquette'));
  card.appendChild(el('p', { className: 'etiquette-card__subtitle' },
    `${client.name}, please review and accept our community guidelines to receive volunteer lawn care services.`
  ));

  // Rules with checkboxes
  const rulesContainer = el('div', { className: 'etiquette-rules' });
  const checkedState = new Array(etiquetteRules.length).fill(false);
  let swipeControl = null;

  etiquetteRules.forEach((rule, i) => {
    const ruleEl = el('div', { className: 'etiquette-rule' });
    const checkbox = el('input', { type: 'checkbox' });

    checkbox.addEventListener('change', () => {
      checkedState[i] = checkbox.checked;
      ruleEl.classList.toggle('checked', checkbox.checked);
      const allChecked = checkedState.every(Boolean);
      if (swipeControl) swipeControl.setDisabled(!allChecked);
    });

    ruleEl.addEventListener('click', (e) => {
      if (e.target !== checkbox) {
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change'));
      }
    });

    const textEl = el('div', { className: 'etiquette-rule__text' },
      el('div', { className: 'etiquette-rule__title' }, rule.title),
      el('div', { className: 'etiquette-rule__desc' }, rule.desc)
    );

    ruleEl.appendChild(checkbox);
    ruleEl.appendChild(textEl);
    rulesContainer.appendChild(ruleEl);
  });
  card.appendChild(rulesContainer);

  // Swipe to confirm
  const swipeContainer = el('div');
  card.appendChild(swipeContainer);

  // Success state (hidden initially)
  const successEl = el('div', { className: 'etiquette-success' },
    el('div', { className: 'etiquette-success__icon' }, '\u2713'),
    el('div', { className: 'etiquette-success__text' }, 'Welcome to the Community!'),
    el('div', { className: 'etiquette-success__sub' }, 'You can now receive volunteer lawn care services.')
  );
  card.appendChild(successEl);

  overlay.appendChild(card);
  container.innerHTML = '';
  container.appendChild(overlay);

  // Init swipe after DOM is ready
  requestAnimationFrame(() => {
    swipeControl = renderSwipeConfirm(swipeContainer, {
      label: 'Swipe to accept guidelines \u2192',
      disabled: true,
      onConfirm: () => {
        updateState(s => {
          s.etiquetteStatus[params.clientId] = {
            confirmed: true,
            confirmedAt: new Date().toISOString()
          };
        });
        // Show success
        rulesContainer.style.display = 'none';
        swipeContainer.style.display = 'none';
        card.querySelector('.etiquette-card__subtitle').style.display = 'none';
        successEl.classList.add('show');
        showToast('Etiquette agreement confirmed!', 'success');

        // Redirect after delay
        setTimeout(() => navigate('/'), 2000);
      }
    });
  });
}
