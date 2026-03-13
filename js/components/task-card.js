import { el, getInitials, getVolunteerColor, timeAgo, formatDate } from '../utils.js';
import { getState } from '../state.js';

export function renderTaskCard(task, onClick) {
  const state = getState();
  const client = state.clients[task.clientId];
  if (!client) return el('div');

  const statusMap = {
    new: { badge: 'badge--green', label: 'New', cardClass: 'task-card--new' },
    unclaimed: { badge: 'badge--yellow', label: 'Unclaimed >48h', cardClass: 'task-card--unclaimed' },
    active: { badge: 'badge--blue', label: 'Active', cardClass: 'task-card--active' },
    completed: { badge: 'badge--gray', label: 'Completed', cardClass: '' }
  };
  const s = statusMap[task.status] || statusMap.new;

  const card = el('div', {
    className: `task-card ${s.cardClass}`,
    onClick: () => onClick && onClick(task)
  });

  // Status badge
  card.appendChild(el('div', { className: 'task-card__status' },
    el('span', { className: `badge ${s.badge}` }, s.label)
  ));

  // Client info
  const clientSection = el('div', { className: 'task-card__client' },
    el('div', { className: 'avatar', style: { background: '#757575' } }, getInitials(client.name)),
    el('div', {},
      el('div', { className: 'task-card__client-name' }, client.name),
      el('div', { className: 'task-card__client-detail' }, `Age ${client.age} \u2022 ${client.zip}`)
    )
  );
  card.appendChild(clientSection);

  // Description
  card.appendChild(el('p', { className: 'task-card__description' }, task.description));

  // Details
  const details = el('div', { className: 'task-card__details' });
  task.toolsNeeded.forEach(tool => {
    const icons = { mower: '\uD83C\uDF3F', trimmer: '\u2702\uFE0F', edger: '\uD83D\uDDC2\uFE0F', blower: '\uD83C\uDF2C\uFE0F' };
    details.appendChild(el('span', { className: 'task-card__detail' }, `${icons[tool] || ''} ${tool}`));
  });
  details.appendChild(el('span', { className: 'task-card__detail' }, `\uD83D\uDCCD ${client.zip}`));
  details.appendChild(el('span', { className: 'task-card__detail' }, `\uD83D\uDD52 ${timeAgo(task.createdAt)}`));
  if (task.scheduledTime) {
    details.appendChild(el('span', { className: 'task-card__detail' }, `\uD83D\uDCC5 ${formatDate(task.scheduledTime)}`));
  }
  card.appendChild(details);

  // Team preview
  if (task.team && task.team.length > 0) {
    const teamPreview = el('div', { className: 'task-card__team-preview' });
    const avatars = el('div', { className: 'task-card__team-avatars' });
    task.team.forEach(vid => {
      const v = state.volunteers[vid];
      if (v) avatars.appendChild(el('div', { className: 'avatar', style: { background: getVolunteerColor(vid) } }, getInitials(v.name)));
    });
    teamPreview.appendChild(avatars);
    teamPreview.appendChild(el('span', {}, `${task.team.length} volunteer${task.team.length > 1 ? 's' : ''} assigned`));
    card.appendChild(teamPreview);
  }

  return card;
}
