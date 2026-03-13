import { getState, updateState } from '../state.js';
import { el, formatDate } from '../utils.js';
import { navigate } from '../router.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function render(container) {
  const state = getState();

  if (state.currentRole !== 'admin') {
    container.appendChild(el('div', { className: 'page empty-state' },
      el('div', { className: 'empty-state__icon' }, '\uD83D\uDD12'),
      el('div', { className: 'empty-state__text' }, 'Admin access only'),
      el('p', { style: { color: '#757575' } }, 'Switch to Admin role to access this panel')
    ));
    return;
  }

  const page = el('div', { className: 'page' });

  page.appendChild(el('div', { className: 'page__header' },
    el('h1', { className: 'page__title' }, 'Admin Scoring Panel'),
    el('p', { className: 'page__subtitle' }, 'Monitor client scores, violations, and manage accounts')
  ));

  // Client Scores Table
  const scoresPanel = el('div', { className: 'scoring-panel' });
  scoresPanel.appendChild(el('h3', { className: 'card__title', style: { marginBottom: '16px' } }, 'Client Scores'));

  const tableWrap = el('div', { className: 'table-wrap' });
  const table = el('table', { className: 'table' });

  // Header
  const thead = el('thead');
  const headerRow = el('tr');
  ['Client', 'Age', 'Score', 'Violations', 'Etiquette Status', 'Actions'].forEach(h => {
    headerRow.appendChild(el('th', {}, h));
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Body
  const tbody = el('tbody');
  Object.values(state.clients).forEach(client => {
    const scoreData = state.scores[client.id] || { score: 100, violations: [] };
    const etiquette = state.etiquetteStatus[client.id];

    const row = el('tr');

    // Name
    row.appendChild(el('td', {},
      el('div', { style: { fontWeight: '500' } }, client.name),
      el('div', { style: { fontSize: '0.75rem', color: '#757575' } }, client.address)
    ));

    // Age
    row.appendChild(el('td', {}, String(client.age)));

    // Score
    const scoreClass = scoreData.score >= 80 ? 'score-cell--good' : scoreData.score >= 60 ? 'score-cell--warning' : 'score-cell--danger';
    row.appendChild(el('td', { className: `score-cell ${scoreClass}` }, String(scoreData.score)));

    // Violations count
    row.appendChild(el('td', {},
      el('span', { className: `badge ${scoreData.violations.length > 3 ? 'badge--red' : 'badge--gray'}` },
        `${scoreData.violations.length} violations`
      )
    ));

    // Etiquette
    row.appendChild(el('td', {},
      etiquette?.confirmed
        ? el('span', { className: 'badge badge--green' }, '\u2713 Confirmed')
        : el('span', { className: 'badge badge--yellow' }, 'Pending')
    ));

    // Actions
    const actions = el('td');
    actions.appendChild(el('button', {
      className: 'btn btn--sm btn--secondary',
      style: { marginRight: '4px' },
      onClick: () => showViolationLog(client, scoreData)
    }, 'View Log'));

    if (!client.active || scoreData.score < 60) {
      actions.appendChild(el('button', {
        className: 'btn btn--sm btn--danger',
        onClick: () => showDeactivateModal(client)
      }, client.active ? 'Deactivate' : 'Deactivated'));
    }
    row.appendChild(actions);
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  scoresPanel.appendChild(tableWrap);
  page.appendChild(scoresPanel);

  // Scoring Rules Reference
  const rulesPanel = el('div', { className: 'scoring-panel' });
  rulesPanel.appendChild(el('h3', { className: 'card__title', style: { marginBottom: '16px' } }, 'Scoring Rules'));
  const rulesTable = el('table', { className: 'table' });
  const rThead = el('thead');
  const rHeaderRow = el('tr');
  ['Violation', 'Points Deducted'].forEach(h => rHeaderRow.appendChild(el('th', {}, h)));
  rThead.appendChild(rHeaderRow);
  rulesTable.appendChild(rThead);

  const rTbody = el('tbody');
  [
    ['Verbal aggression', '-20'],
    ['Property damage claim (false)', '-15'],
    ['Rude to volunteer', '-10'],
    ['Unreasonable demand', '-7'],
    ['Late cancellation', '-5'],
    ['Schedule change last minute', '-4'],
    ['Minor complaint', '-3']
  ].forEach(([rule, pts]) => {
    const row = el('tr');
    row.appendChild(el('td', {}, rule));
    row.appendChild(el('td', { style: { color: '#EB5757', fontWeight: '600' } }, pts));
    rTbody.appendChild(row);
  });
  rulesTable.appendChild(rTbody);
  rulesPanel.appendChild(rulesTable);
  page.appendChild(rulesPanel);

  // Private Notes Review
  const notesPanel = el('div', { className: 'scoring-panel' });
  notesPanel.appendChild(el('h3', { className: 'card__title', style: { marginBottom: '16px' } }, 'Private Notes Review'));

  Object.entries(state.privateNotes).forEach(([clientId, notes]) => {
    const client = state.clients[clientId];
    if (!client || notes.length === 0) return;

    notesPanel.appendChild(el('h4', { style: { fontSize: '0.875rem', fontWeight: '600', marginTop: '12px', marginBottom: '8px' } },
      `${client.name} (${notes.length} notes)`
    ));

    notes.forEach(note => {
      const author = state.volunteers[note.author]?.name || note.author;
      const noteEl = el('div', { className: 'private-note' });
      noteEl.appendChild(el('div', { className: 'private-note__author' }, `${author} \u2022 ${formatDate(note.timestamp)}`));
      noteEl.appendChild(el('p', {}, note.text));
      notesPanel.appendChild(noteEl);
    });
  });
  page.appendChild(notesPanel);

  container.innerHTML = '';
  container.appendChild(page);
}

function showViolationLog(client, scoreData) {
  openModal(`Violations: ${client.name}`, (body) => {
    if (scoreData.violations.length === 0) {
      body.appendChild(el('p', { style: { color: '#9E9E9E', textAlign: 'center', padding: '24px' } }, 'No violations recorded'));
      return;
    }

    body.appendChild(el('div', { style: { marginBottom: '16px', padding: '12px', background: '#F5F5F5', borderRadius: '8px' } },
      el('span', { style: { fontWeight: '600' } }, `Current Score: `),
      el('span', { style: { fontWeight: '700', color: scoreData.score < 60 ? '#EB5757' : '#2D5A27' } }, String(scoreData.score)),
      el('span', { style: { color: '#757575' } }, ' / 100')
    ));

    const log = el('div', { className: 'violation-log' });
    scoreData.violations.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(v => {
      log.appendChild(el('div', { className: 'violation-entry' },
        el('span', { className: 'violation-entry__points' }, String(v.points)),
        el('span', { style: { flex: 1 } }, v.rule),
        el('span', { style: { color: '#9E9E9E', fontSize: '0.75rem' } }, formatDate(v.date))
      ));
    });
    body.appendChild(log);
  });
}

function showDeactivateModal(client) {
  openModal('Silent Deactivation', (body) => {
    const section = el('div', { className: 'deactivate-section' });
    section.appendChild(el('div', { className: 'deactivate-section__title' }, `Deactivate ${client.name}?`));
    section.appendChild(el('p', { style: { fontSize: '0.875rem', marginBottom: '16px' } },
      'This will silently remove the client from receiving new volunteer services. Existing active tasks will be completed but no new tasks will be created.'
    ));

    section.appendChild(el('div', { className: 'form-group' },
      el('label', { className: 'form-label' }, 'Reason Code'),
      (() => {
        const sel = el('select', { className: 'form-select', id: 'deactivate-reason' });
        ['Repeated violations', 'Verbal aggression', 'Safety concern', 'False claims', 'Other'].forEach(r => {
          sel.appendChild(el('option', { value: r }, r));
        });
        return sel;
      })()
    ));

    section.appendChild(el('div', { className: 'form-group' },
      el('label', { className: 'form-label' }, 'Admin Notes'),
      el('textarea', {
        className: 'form-input', id: 'deactivate-notes',
        rows: '3', placeholder: 'Document the reason for deactivation...',
        style: { resize: 'vertical' }
      })
    ));

    body.appendChild(section);
  }, (actions) => {
    actions.appendChild(el('button', { className: 'btn btn--secondary', onClick: closeModal }, 'Cancel'));
    actions.appendChild(el('button', {
      className: 'btn btn--danger',
      onClick: () => {
        updateState(s => {
          if (s.clients[client.id]) {
            s.clients[client.id].active = false;
          }
        });
        closeModal();
        showToast(`${client.name} has been deactivated`, 'error');
        // Re-render
        const container = document.getElementById('app');
        render(container);
      }
    }, 'Deactivate Client'));
  });
}
