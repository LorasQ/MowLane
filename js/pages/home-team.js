import { getState, updateState } from '../state.js';
import { el, getInitials, getVolunteerColor, formatDate, haversineDistance } from '../utils.js';
import { navigate } from '../router.js';
import { renderChatWindow } from '../components/chat-window.js';
import { renderHazardPin } from '../components/hazard-marker.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function render(container, params) {
  const state = getState();
  const task = state.tasks.find(t => t.id === params.taskId);
  if (!task) {
    container.appendChild(el('div', { className: 'page empty-state' },
      el('div', { className: 'empty-state__icon' }, '\uD83D\uDD0D'),
      el('div', { className: 'empty-state__text' }, 'Task not found')
    ));
    return;
  }

  const client = state.clients[task.clientId];
  if (!client) return;

  const isVolunteer = state.currentRole === 'volunteer';
  const isAdmin = state.currentRole === 'admin';
  const isClient = state.currentRole === 'client';

  const page = el('div', { className: 'page' });

  // Client Header
  const header = el('div', { className: 'client-header' });
  header.appendChild(el('div', { className: 'avatar avatar--lg', style: { background: '#757575' } }, getInitials(client.name)));
  const headerInfo = el('div', { className: 'client-header__info' });
  headerInfo.appendChild(el('div', { className: 'client-header__name' }, client.name));
  headerInfo.appendChild(el('div', { className: 'client-header__address' }, `${client.address} \u2022 Age ${client.age}`));
  header.appendChild(headerInfo);

  const badges = el('div', { className: 'client-header__badges' });
  const etiquette = state.etiquetteStatus[task.clientId];
  if (etiquette && etiquette.confirmed) {
    badges.appendChild(el('span', { className: 'badge badge--green' }, '\u2713 Etiquette Confirmed'));
  } else {
    const etqBadge = el('a', {
      className: 'badge badge--yellow',
      href: `#/etiquette/${task.clientId}`,
      style: { cursor: 'pointer', textDecoration: 'none' }
    }, '\u26A0 Etiquette Pending');
    badges.appendChild(etqBadge);
  }
  const scoreClass = client.etiquetteScore >= 80 ? 'badge--green' : client.etiquetteScore >= 60 ? 'badge--yellow' : 'badge--red';
  badges.appendChild(el('span', { className: `badge ${scoreClass}` }, `Score: ${client.etiquetteScore}`));
  header.appendChild(badges);
  page.appendChild(header);

  // Two-column: Service History + Team Members
  const grid = el('div', { className: 'home-team-grid' });

  // Service History
  const historySection = el('div', { className: 'service-history' });
  historySection.appendChild(el('h3', { className: 'card__title', style: { marginBottom: '16px' } }, 'Service History'));
  const clientTasks = state.tasks.filter(t => t.clientId === task.clientId && t.status === 'completed');
  if (clientTasks.length === 0) {
    historySection.appendChild(el('p', { style: { color: '#9E9E9E', fontSize: '0.875rem' } }, 'No previous services'));
  } else {
    clientTasks.forEach(ct => {
      const entry = el('div', { className: 'service-entry' });
      entry.appendChild(el('div', { className: 'service-entry__date' }, formatDate(ct.completedAt)));
      const text = el('div', { className: 'service-entry__text' });
      text.appendChild(el('span', { className: 'service-entry__volunteer' },
        ct.team.map(v => state.volunteers[v]?.name?.split(' ')[0] || v).join(', ')
      ));
      text.appendChild(document.createTextNode(` \u2014 ${ct.description}`));
      entry.appendChild(text);
      historySection.appendChild(entry);
    });
  }
  grid.appendChild(historySection);

  // Team Members
  const teamSection = el('div', { className: 'team-members' });
  teamSection.appendChild(el('h3', { className: 'card__title', style: { marginBottom: '16px' } }, 'Team Members'));
  if (task.team.length === 0) {
    teamSection.appendChild(el('p', { style: { color: '#9E9E9E', fontSize: '0.875rem' } }, 'No team members yet'));
  } else {
    task.team.forEach(vid => {
      const v = state.volunteers[vid];
      if (!v) return;
      const member = el('div', { className: 'team-member' });
      member.appendChild(el('div', { className: 'avatar', style: { background: getVolunteerColor(vid) } }, getInitials(v.name)));
      const info = el('div', { className: 'team-member__info' });
      info.appendChild(el('div', { className: 'team-member__name' }, v.name));
      info.appendChild(el('div', { className: 'team-member__role' }, v.equipment.join(', ')));
      member.appendChild(info);
      member.appendChild(el('div', { className: 'team-member__stats' }, `${v.totalHours}h \u2022 ${v.serviceCount} jobs`));
      teamSection.appendChild(member);
    });
  }
  grid.appendChild(teamSection);
  page.appendChild(grid);

  // Hazard Map
  const hazardSection = el('div', { className: 'hazard-map' });
  const hazardHeader = el('div', { className: 'hazard-map__header' });
  hazardHeader.appendChild(el('h3', { className: 'hazard-map__title' }, 'Hazard Map'));
  if (isVolunteer || isAdmin) {
    hazardHeader.appendChild(el('button', {
      className: 'btn btn--warning btn--sm',
      onClick: () => {
        showToast('Click on the lawn to place a hazard marker', 'info');
        diagram.style.cursor = 'crosshair';
        diagram.dataset.adding = 'true';
      }
    }, '+ Add Hazard'));
  }
  hazardSection.appendChild(hazardHeader);

  const diagram = el('div', { className: 'lawn-diagram' });
  diagram.appendChild(el('div', { className: 'lawn-diagram__house' }, 'HOUSE'));
  diagram.appendChild(el('div', { className: 'lawn-diagram__driveway' }));

  // Render existing hazard markers
  const markers = state.hazardMarkers[task.clientId] || [];
  markers.forEach(m => diagram.appendChild(renderHazardPin(m)));

  // Click to add hazard
  diagram.addEventListener('click', (e) => {
    if (diagram.dataset.adding !== 'true') return;
    const rect = diagram.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    diagram.dataset.adding = 'false';
    diagram.style.cursor = 'crosshair';

    openModal('Add Hazard', (body) => {
      body.appendChild(el('div', { className: 'form-group' },
        el('label', { className: 'form-label' }, 'Hazard Type'),
        (() => {
          const sel = el('select', { className: 'form-select', id: 'hazard-type' });
          ['sprinkler', 'root', 'hole', 'wire', 'pet', 'slope', 'object'].forEach(t => {
            sel.appendChild(el('option', { value: t }, t.charAt(0).toUpperCase() + t.slice(1)));
          });
          return sel;
        })()
      ));
      body.appendChild(el('div', { className: 'form-group' },
        el('label', { className: 'form-label' }, 'Description'),
        el('input', { className: 'form-input', id: 'hazard-label', placeholder: 'e.g., Hidden sprinkler head' })
      ));
    }, (actions) => {
      actions.appendChild(el('button', { className: 'btn btn--secondary', onClick: closeModal }, 'Cancel'));
      actions.appendChild(el('button', {
        className: 'btn btn--warning',
        onClick: () => {
          const type = document.getElementById('hazard-type').value;
          const label = document.getElementById('hazard-label').value || type;
          updateState(s => {
            if (!s.hazardMarkers[task.clientId]) s.hazardMarkers[task.clientId] = [];
            s.hazardMarkers[task.clientId].push({
              id: `hz-${Date.now()}`, x, y, type, label,
              addedBy: s.currentUser
            });
          });
          closeModal();
          showToast('Hazard marker added', 'success');
          render(container, params);
        }
      }, 'Add Marker'));
    });
  });

  hazardSection.appendChild(diagram);

  // Hazard legend
  const legend = el('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px', fontSize: '0.75rem', color: '#757575' } });
  markers.forEach(m => {
    legend.appendChild(el('span', {}, `\u26A0 ${m.label} (${m.addedBy})`));
  });
  hazardSection.appendChild(legend);
  page.appendChild(hazardSection);

  // Chat (volunteers + admin only)
  if (isVolunteer || isAdmin) {
    const chatSection = el('div', { style: { marginBottom: '24px' } });
    chatSection.appendChild(el('h3', { style: { fontSize: '1.125rem', fontWeight: '600', marginBottom: '12px' } }, 'Team Chat'));
    const chatContainer = el('div');
    renderChatWindow(task.id, chatContainer);
    chatSection.appendChild(chatContainer);
    page.appendChild(chatSection);
  }

  // Pass to Buddy (volunteers only)
  if (isVolunteer && task.team.includes(state.currentUser)) {
    const passSection = el('div', { className: 'pass-buddy', style: { marginBottom: '24px' } });
    passSection.appendChild(el('button', {
      className: 'btn btn--blue',
      onClick: () => showPassBuddyModal(task)
    }, '\uD83E\uDD1D Pass to Buddy'));
    page.appendChild(passSection);
  }

  // Private Notes (volunteers + admin only, completely omitted from DOM for clients)
  if (isVolunteer || isAdmin) {
    const notesSection = el('div', { className: 'private-notes' });
    notesSection.appendChild(el('div', { className: 'private-notes__header' },
      el('span', {}, '\uD83D\uDD12'),
      el('span', {}, 'Private Notes (hidden from clients)')
    ));

    const notes = state.privateNotes[task.clientId] || [];
    notes.forEach(note => {
      const author = state.volunteers[note.author]?.name || note.author;
      const noteEl = el('div', { className: 'private-note' });
      noteEl.appendChild(el('div', { className: 'private-note__author' }, `${author} \u2022 ${formatDate(note.timestamp)}`));
      noteEl.appendChild(el('p', {}, note.text));
      notesSection.appendChild(noteEl);
    });

    // Add note
    const addRow = el('div', { className: 'private-note__add' });
    const noteInput = el('input', { className: 'form-input', placeholder: 'Add a private note...' });
    addRow.appendChild(noteInput);
    addRow.appendChild(el('button', {
      className: 'btn btn--primary btn--sm',
      onClick: () => {
        const text = noteInput.value.trim();
        if (!text) return;
        updateState(s => {
          if (!s.privateNotes[task.clientId]) s.privateNotes[task.clientId] = [];
          s.privateNotes[task.clientId].push({
            id: `pn-${Date.now()}`,
            author: s.currentUser,
            text,
            timestamp: new Date().toISOString()
          });
        });
        noteInput.value = '';
        showToast('Private note added', 'success');
        render(container, params);
      }
    }, 'Add'));
    notesSection.appendChild(addRow);
    page.appendChild(notesSection);
  }

  container.innerHTML = '';
  container.appendChild(page);
}

function showPassBuddyModal(task) {
  const state = getState();
  const currentVol = state.volunteers[state.currentUser];
  const availableBuddies = Object.values(state.volunteers).filter(v =>
    v.id !== state.currentUser && !task.team.includes(v.id)
  );

  openModal('Pass to Buddy', (body) => {
    body.appendChild(el('p', { style: { marginBottom: '16px', color: '#616161', fontSize: '0.875rem' } },
      'Hand off this task to a nearby volunteer. They\'ll receive the task details and any notes.'
    ));

    if (availableBuddies.length === 0) {
      body.appendChild(el('p', { style: { color: '#9E9E9E', textAlign: 'center', padding: '24px' } }, 'No available volunteers nearby'));
      return;
    }

    const list = el('div', { className: 'buddy-list' });
    availableBuddies.forEach(buddy => {
      const dist = haversineDistance(currentVol.lat, currentVol.lon, buddy.lat, buddy.lon).toFixed(1);
      const card = el('div', { className: 'buddy-card' });
      card.appendChild(el('div', { className: 'avatar', style: { background: getVolunteerColor(buddy.id) } }, getInitials(buddy.name)));
      const info = el('div', { className: 'buddy-card__info' });
      info.appendChild(el('div', { className: 'buddy-card__name' }, buddy.name));
      info.appendChild(el('div', { className: 'buddy-card__distance' }, `${dist} mi away \u2022 ${buddy.totalHours}h experience`));
      card.appendChild(info);
      card.appendChild(el('button', {
        className: 'btn btn--primary btn--sm',
        onClick: () => {
          updateState(s => {
            const t = s.tasks.find(t => t.id === task.id);
            if (t) {
              t.team = t.team.filter(id => id !== s.currentUser);
              if (!t.team.includes(buddy.id)) t.team.push(buddy.id);
            }
          });
          closeModal();
          showToast(`Task passed to ${buddy.name.split(' ')[0]}!`, 'success');
          navigate('/');
        }
      }, 'Pass'));
      list.appendChild(card);
    });
    body.appendChild(list);

    // Optional note
    body.appendChild(el('div', { className: 'form-group', style: { marginTop: '16px' } },
      el('label', { className: 'form-label' }, 'Add a note (optional)'),
      el('input', { className: 'form-input', placeholder: 'e.g., Client prefers morning visits' })
    ));
  });
}
