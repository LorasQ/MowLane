import { getState, updateState } from '../state.js';
import { el, haversineDistance } from '../utils.js';
import { navigate } from '../router.js';
import { renderTaskCard } from '../components/task-card.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

let filters = { distance: 10, tab: 'all', sort: 'newest' };

export function render(container) {
  const state = getState();

  if (state.currentRole !== 'volunteer') {
    const page = el('div', { className: 'page' });
    page.appendChild(el('div', { className: 'empty-state' },
      el('div', { className: 'empty-state__icon' }, '\uD83D\uDD0D'),
      el('div', { className: 'empty-state__text' }, 'Task finding is for volunteers only'),
      el('p', { style: { color: '#757575' } }, 'Switch to a volunteer role to find tasks')
    ));
    container.appendChild(page);
    return;
  }

  const volunteer = state.volunteers[state.currentUser];
  const page = el('div', { className: 'page' });

  // Header
  page.appendChild(el('div', { className: 'page__header' },
    el('h1', { className: 'page__title' }, 'Find a Task'),
    el('p', { className: 'page__subtitle' }, 'Browse available lawn care tasks near you')
  ));

  // Filter bar
  const filterBar = el('div', { className: 'filter-bar' });

  // Distance filters
  const distGroup = el('div', { className: 'filter-group' });
  [3, 5, 10].forEach(d => {
    distGroup.appendChild(el('button', {
      className: `filter-btn ${filters.distance === d ? 'filter-btn--active' : ''}`,
      onClick: () => { filters.distance = d; render(container); }
    }, `${d} mi`));
  });
  distGroup.appendChild(el('button', {
    className: `filter-btn ${filters.distance === 999 ? 'filter-btn--active' : ''}`,
    onClick: () => { filters.distance = 999; render(container); }
  }, '10+ mi'));
  filterBar.appendChild(distGroup);

  // Tab filters
  const tabGroup = el('div', { className: 'filter-group' });
  [
    { key: 'needs-team', label: 'Needs Team' },
    { key: 'new', label: 'New' },
    { key: 'all', label: 'All' }
  ].forEach(t => {
    tabGroup.appendChild(el('button', {
      className: `filter-btn ${filters.tab === t.key ? 'filter-btn--active' : ''}`,
      onClick: () => { filters.tab = t.key; render(container); }
    }, t.label));
  });
  filterBar.appendChild(tabGroup);

  // Sort
  const sortSelect = el('select', {
    className: 'form-select',
    style: { width: 'auto' },
    onChange: (e) => { filters.sort = e.target.value; render(container); }
  });
  [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'distance', label: 'Nearest First' }
  ].forEach(o => {
    const opt = el('option', { value: o.value }, o.label);
    if (filters.sort === o.value) opt.selected = true;
    sortSelect.appendChild(opt);
  });
  filterBar.appendChild(sortSelect);
  page.appendChild(filterBar);

  // Filter tasks
  let tasks = state.tasks.filter(t => t.status !== 'completed');

  // Distance filter
  tasks = tasks.map(t => {
    const client = state.clients[t.clientId];
    if (!client || !volunteer) return { ...t, distance: 999 };
    return { ...t, distance: haversineDistance(volunteer.lat, volunteer.lon, client.lat, client.lon) };
  }).filter(t => t.distance <= filters.distance);

  // Tab filter
  if (filters.tab === 'needs-team') {
    tasks = tasks.filter(t => t.team.length === 0 || (t.status === 'active' && t.team.length < 3));
  } else if (filters.tab === 'new') {
    tasks = tasks.filter(t => t.status === 'new');
  }

  // Sort
  if (filters.sort === 'newest') tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  else if (filters.sort === 'oldest') tasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  else if (filters.sort === 'distance') tasks.sort((a, b) => a.distance - b.distance);

  // Task grid
  if (tasks.length === 0) {
    page.appendChild(el('div', { className: 'empty-state' },
      el('div', { className: 'empty-state__icon' }, '\uD83D\uDD0D'),
      el('div', { className: 'empty-state__text' }, 'No tasks match your filters'),
      el('p', { style: { color: '#757575' } }, 'Try expanding your search radius')
    ));
  } else {
    const grid = el('div', { className: 'task-grid' });
    tasks.forEach(task => {
      const card = renderTaskCard(task, (t) => {
        if (t.team.length > 0 && !t.team.includes(state.currentUser)) {
          showJoinModal(t);
        } else if (t.team.length === 0) {
          showAcceptModal(t);
        } else {
          navigate(`/home-team/${t.id}`);
        }
      });
      grid.appendChild(card);
    });
    page.appendChild(grid);
  }

  container.innerHTML = '';
  container.appendChild(page);
}

function showAcceptModal(task) {
  const state = getState();
  const client = state.clients[task.clientId];
  let selectedTime = null;

  openModal('Accept Task', (body) => {
    body.appendChild(el('p', { style: { marginBottom: '16px', color: '#616161' } },
      `You're accepting a task for ${client.name} at ${client.address}.`
    ));

    body.appendChild(el('div', { className: 'form-label' }, 'Choose a time slot'));
    const picker = el('div', { className: 'time-picker' });
    const slots = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM'];
    slots.forEach(slot => {
      const btn = el('button', {
        className: 'time-slot',
        onClick: () => {
          picker.querySelectorAll('.time-slot').forEach(b => b.classList.remove('time-slot--selected'));
          btn.classList.add('time-slot--selected');
          selectedTime = slot;
        }
      }, slot);
      picker.appendChild(btn);
    });
    body.appendChild(picker);

    body.appendChild(el('label', { className: 'form-checkbox', style: { marginTop: '12px' } },
      el('input', { type: 'checkbox' }),
      'Invite nearby volunteers to join'
    ));
  }, (actions) => {
    actions.appendChild(el('button', { className: 'btn btn--secondary', onClick: closeModal }, 'Cancel'));
    actions.appendChild(el('button', {
      className: 'btn btn--primary',
      onClick: () => {
        if (!selectedTime) {
          showToast('Please select a time slot', 'warning');
          return;
        }
        updateState(s => {
          const t = s.tasks.find(t => t.id === task.id);
          if (t) {
            t.team.push(s.currentUser);
            t.status = 'active';
            // Set scheduled time for tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 2);
            const [time, period] = selectedTime.split(' ');
            const [hours, mins] = time.split(':');
            let h = parseInt(hours);
            if (period === 'PM' && h !== 12) h += 12;
            tomorrow.setHours(h, parseInt(mins), 0, 0);
            t.scheduledTime = tomorrow.toISOString();
            // Set chat expiry
            s.chatExpiry[task.id] = new Date(tomorrow.getTime() + 24 * 3600000).toISOString();
          }
        });
        closeModal();
        showToast('Task accepted! Check your dashboard.', 'success');
        navigate('/');
      }
    }, 'Accept Task'));
  });
}

function showJoinModal(task) {
  const state = getState();
  const client = state.clients[task.clientId];

  openModal('Join Team', (body) => {
    body.appendChild(el('p', { style: { marginBottom: '16px', color: '#616161' } },
      `Join the team for ${client.name}'s lawn at ${client.address}.`
    ));

    // Show existing team
    body.appendChild(el('div', { className: 'form-label' }, 'Current Team'));
    const members = el('div', { className: 'join-team-members' });
    task.team.forEach(vid => {
      const v = state.volunteers[vid];
      if (!v) return;
      const member = el('div', { className: 'join-team-member' });
      member.appendChild(el('div', { className: 'avatar', style: { background: '#2D5A27' } },
        v.name.split(' ').map(w => w[0]).join('')
      ));
      member.appendChild(el('span', {}, v.name.split(' ')[0]));
      members.appendChild(member);
    });
    body.appendChild(members);

    if (task.scheduledTime) {
      body.appendChild(el('div', { style: { marginTop: '16px', padding: '12px', background: '#E3F0FF', borderRadius: '8px', fontSize: '0.875rem' } },
        `Scheduled: ${new Date(task.scheduledTime).toLocaleString()}`
      ));
    }
  }, (actions) => {
    actions.appendChild(el('button', { className: 'btn btn--secondary', onClick: closeModal }, 'Cancel'));
    actions.appendChild(el('button', {
      className: 'btn btn--primary',
      onClick: () => {
        updateState(s => {
          const t = s.tasks.find(t => t.id === task.id);
          if (t && !t.team.includes(s.currentUser)) {
            t.team.push(s.currentUser);
          }
        });
        closeModal();
        showToast('You\'ve joined the team!', 'success');
        navigate(`/home-team/${task.id}`);
      }
    }, 'Join Team'));
  });
}
