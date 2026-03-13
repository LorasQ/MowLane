import { getState } from '../state.js';
import { el, getInitials, getVolunteerColor } from '../utils.js';
import { navigate } from '../router.js';

export function render(container) {
  const state = getState();
  const role = state.currentRole;

  if (role === 'client') {
    renderClientDashboard(container, state);
    return;
  }
  if (role === 'admin') {
    navigate('/admin/scoring');
    return;
  }

  const volunteer = state.volunteers[state.currentUser];
  if (!volunteer) return;

  const page = el('div', { className: 'page' });

  // Header
  const header = el('div', { className: 'page__header' });
  header.appendChild(el('h1', { className: 'page__title' }, `Welcome back, ${volunteer.name.split(' ')[0]}`));
  header.appendChild(el('p', { className: 'page__subtitle' }, 'Here\'s your volunteer dashboard'));
  page.appendChild(header);

  // Stats bar
  const stats = el('div', { className: 'dashboard-stats' });
  const myTasks = state.tasks.filter(t => t.team.includes(state.currentUser));
  const activeTasks = myTasks.filter(t => t.status === 'active');
  const completedTasks = myTasks.filter(t => t.status === 'completed');

  const statItems = [
    { value: volunteer.totalHours, label: 'Total Hours' },
    { value: volunteer.serviceCount, label: 'Services Done' },
    { value: activeTasks.length, label: 'Active Tasks' },
    { value: completedTasks.length, label: 'Completed' }
  ];
  statItems.forEach(s => {
    stats.appendChild(el('div', { className: 'stat-box' },
      el('div', { className: 'stat-box__value' }, String(s.value)),
      el('div', { className: 'stat-box__label' }, s.label)
    ));
  });
  page.appendChild(stats);

  // Active Tasks
  page.appendChild(el('h2', { style: { fontSize: '1.25rem', marginBottom: '16px' } }, 'My Active Tasks'));

  if (activeTasks.length === 0) {
    page.appendChild(el('div', { className: 'empty-state' },
      el('div', { className: 'empty-state__icon' }, '\uD83C\uDF3F'),
      el('div', { className: 'empty-state__text' }, 'No active tasks'),
      el('button', { className: 'btn btn--primary', onClick: () => navigate('/find-task') }, 'Find a Task')
    ));
  } else {
    const taskList = el('div', { className: 'active-tasks' });
    activeTasks.forEach(task => {
      const client = state.clients[task.clientId];
      if (!client) return;

      const card = el('div', {
        className: 'active-task-card',
        onClick: () => navigate(`/home-team/${task.id}`)
      });

      card.appendChild(el('div', { className: 'active-task-card__icon' }, '\uD83C\uDF3F'));

      const info = el('div', { className: 'active-task-card__info' });
      info.appendChild(el('div', { className: 'active-task-card__client' }, client.name));
      const meta = el('div', { className: 'active-task-card__meta' });
      meta.appendChild(el('span', {}, client.address));
      if (task.scheduledTime) {
        meta.appendChild(el('span', {}, new Date(task.scheduledTime).toLocaleDateString()));
      }
      info.appendChild(meta);
      card.appendChild(info);

      // Team avatars
      const teamAvatars = el('div', { className: 'active-task-card__team' });
      task.team.forEach(vid => {
        const v = state.volunteers[vid];
        if (v) teamAvatars.appendChild(el('div', { className: 'avatar', style: { background: getVolunteerColor(vid) } }, getInitials(v.name)));
      });
      card.appendChild(teamAvatars);

      card.appendChild(el('span', { style: { color: '#9E9E9E', fontSize: '1.25rem' } }, '\u203A'));
      taskList.appendChild(card);
    });
    page.appendChild(taskList);
  }

  // Profile Settings (collapsible)
  const settingsSection = el('div', { style: { marginTop: '32px' } });
  const settingsTrigger = el('button', { className: 'collapsible__trigger' }, 'Profile Settings');
  const settingsContent = el('div', { className: 'collapsible__content' });

  settingsTrigger.addEventListener('click', () => {
    settingsTrigger.classList.toggle('open');
    settingsContent.classList.toggle('open');
  });

  const settingsPanel = el('div', { className: 'profile-settings' });

  // Privacy mode
  const privacySection = el('div', { className: 'profile-settings__section' });
  privacySection.appendChild(el('div', { className: 'profile-settings__label' }, 'Privacy'));
  privacySection.appendChild(el('label', { className: 'form-checkbox' },
    el('input', { type: 'checkbox', checked: state.userSettings.privacyMode ? 'checked' : undefined }),
    'Privacy mode (hide exact location)'
  ));
  settingsPanel.appendChild(privacySection);

  // Equipment
  const equipSection = el('div', { className: 'profile-settings__section' });
  equipSection.appendChild(el('div', { className: 'profile-settings__label' }, 'My Equipment'));
  const equipList = el('div', { className: 'equipment-list' });
  ['mower', 'trimmer', 'edger', 'blower'].forEach(tool => {
    const has = volunteer.equipment.includes(tool);
    equipList.appendChild(el('label', { className: 'form-checkbox' },
      el('input', { type: 'checkbox', checked: has ? 'checked' : undefined }),
      tool.charAt(0).toUpperCase() + tool.slice(1)
    ));
  });
  equipSection.appendChild(equipList);
  settingsPanel.appendChild(equipSection);

  // Radius
  const radiusSection = el('div', { className: 'profile-settings__section' });
  radiusSection.appendChild(el('div', { className: 'profile-settings__label' }, `Service Radius: ${state.userSettings.radiusMiles} miles`));
  const slider = el('div', { className: 'radius-slider' });
  slider.appendChild(el('input', { type: 'range', min: '1', max: '15', value: String(state.userSettings.radiusMiles) }));
  const labels = el('div', { className: 'radius-slider__labels' });
  labels.appendChild(el('span', {}, '1 mi'));
  labels.appendChild(el('span', {}, '15 mi'));
  slider.appendChild(labels);
  radiusSection.appendChild(slider);
  settingsPanel.appendChild(radiusSection);

  settingsContent.appendChild(settingsPanel);
  settingsSection.appendChild(settingsTrigger);
  settingsSection.appendChild(settingsContent);
  page.appendChild(settingsSection);

  container.appendChild(page);
}

function renderClientDashboard(container, state) {
  const client = state.clients[state.currentUser];
  if (!client) return;

  const page = el('div', { className: 'page' });
  page.appendChild(el('div', { className: 'page__header' },
    el('h1', { className: 'page__title' }, `Welcome, ${client.name.split(' ')[0]}`),
    el('p', { className: 'page__subtitle' }, 'Your lawn care overview')
  ));

  const stats = el('div', { className: 'dashboard-stats' });
  const myTasks = state.tasks.filter(t => t.clientId === state.currentUser);
  [
    { value: myTasks.filter(t => t.status === 'active').length, label: 'Upcoming Services' },
    { value: myTasks.filter(t => t.status === 'completed').length, label: 'Completed' },
    { value: client.etiquetteScore, label: 'Etiquette Score' }
  ].forEach(s => {
    stats.appendChild(el('div', { className: 'stat-box' },
      el('div', { className: 'stat-box__value' }, String(s.value)),
      el('div', { className: 'stat-box__label' }, s.label)
    ));
  });
  page.appendChild(stats);

  // Active services
  page.appendChild(el('h2', { style: { fontSize: '1.25rem', marginBottom: '16px' } }, 'Your Services'));
  const taskList = el('div', { className: 'active-tasks' });
  myTasks.filter(t => t.status !== 'completed').forEach(task => {
    const card = el('div', {
      className: 'active-task-card',
      onClick: () => navigate(`/home-team/${task.id}`)
    });
    card.appendChild(el('div', { className: 'active-task-card__icon' }, '\uD83C\uDF3F'));
    const info = el('div', { className: 'active-task-card__info' });
    info.appendChild(el('div', { className: 'active-task-card__client' }, task.description));
    const meta = el('div', { className: 'active-task-card__meta' });
    meta.appendChild(el('span', {}, `${task.team.length} volunteer(s) assigned`));
    info.appendChild(meta);
    card.appendChild(info);
    card.appendChild(el('span', { className: `badge badge--${task.status === 'active' ? 'blue' : 'green'}` }, task.status));
    taskList.appendChild(card);
  });
  page.appendChild(taskList);

  container.appendChild(page);
}
