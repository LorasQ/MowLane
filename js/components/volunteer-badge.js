import { el, getInitials, getVolunteerColor } from '../utils.js';

export function renderVolunteerBadge(volunteer, opts = {}) {
  const { showStats = true, size = '' } = opts;
  const avatarClass = size === 'lg' ? 'avatar avatar--lg' : 'avatar';

  const badge = el('div', { className: 'flex', style: { alignItems: 'center', gap: '12px' } },
    el('div', { className: avatarClass, style: { background: getVolunteerColor(volunteer.id) } },
      getInitials(volunteer.name)
    ),
    el('div', {},
      el('div', { style: { fontWeight: '600' } }, volunteer.name),
      showStats ? el('div', { style: { fontSize: '0.75rem', color: '#757575' } },
        `${volunteer.totalHours}h \u2022 ${volunteer.serviceCount} jobs`
      ) : null
    )
  );

  return badge;
}
