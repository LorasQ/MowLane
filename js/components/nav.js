import { getState, setState, subscribe } from '../state.js';
import { el, getInitials, getVolunteerColor } from '../utils.js';
import { navigate } from '../router.js';

const navLinks = [
  { label: 'Dashboard', route: '/' },
  { label: 'Find Task', route: '/find-task' },
];

export function renderNav() {
  const nav = document.getElementById('main-nav');
  const state = getState();
  const user = getCurrentUser(state);

  nav.innerHTML = '';
  nav.appendChild(el('a', { className: 'nav__logo', href: '#/', onClick: (e) => { e.preventDefault(); navigate('/'); }},
    el('span', { innerHTML: '&#x1F33F;' }),
    el('span', {}, 'MowYourLane')
  ));

  const links = el('div', { className: 'nav__links' });
  navLinks.forEach(link => {
    links.appendChild(el('a', {
      className: 'nav__link',
      href: `#${link.route}`,
      'data-route': link.route,
    }, link.label));
  });

  if (state.currentRole === 'admin') {
    links.appendChild(el('a', {
      className: 'nav__link',
      href: '#/admin/scoring',
      'data-route': '/admin/scoring',
    }, 'Admin Scoring'));
  }

  nav.appendChild(links);

  const userSection = el('div', { className: 'nav__user' });
  const avatar = el('div', { className: 'nav__avatar', style: { background: getVolunteerColor(state.currentUser) || '#757575' } },
    getInitials(user.name)
  );
  userSection.appendChild(avatar);
  userSection.appendChild(el('span', { style: { fontSize: '0.875rem' } },
    `${user.name} (${state.currentRole})`
  ));
  nav.appendChild(userSection);
}

export function renderRoleSwitcher() {
  const container = document.getElementById('role-switcher');
  const state = getState();

  container.innerHTML = '';

  const toggle = el('button', { className: 'role-switcher__toggle', title: 'Switch Role' }, '\u2699');
  const panel = el('div', { className: 'role-switcher__panel' });

  // Volunteers section
  panel.appendChild(el('div', { className: 'role-switcher__heading' }, 'Volunteers'));
  Object.values(state.volunteers).forEach(v => {
    const isActive = state.currentRole === 'volunteer' && state.currentUser === v.id;
    const btn = el('button', {
      className: `role-switcher__option ${isActive ? 'role-switcher__option--active' : ''}`,
      onClick: () => {
        setState('currentUser', v.id);
        setState('currentRole', 'volunteer');
        panel.classList.remove('open');
        renderNav();
        navigate('/');
      }
    },
      el('div', { className: 'avatar avatar--sm', style: { background: getVolunteerColor(v.id) } }, getInitials(v.name)),
      el('div', {},
        el('div', {}, v.name),
        el('div', { className: 'role-switcher__role' }, 'Volunteer')
      )
    );
    panel.appendChild(btn);
  });

  // Client section
  panel.appendChild(el('div', { className: 'role-switcher__heading', style: { marginTop: '8px' } }, 'Clients'));
  Object.values(state.clients).forEach(c => {
    const isActive = state.currentRole === 'client' && state.currentUser === c.id;
    const btn = el('button', {
      className: `role-switcher__option ${isActive ? 'role-switcher__option--active' : ''}`,
      onClick: () => {
        setState('currentUser', c.id);
        setState('currentRole', 'client');
        panel.classList.remove('open');
        renderNav();
        navigate('/');
      }
    },
      el('div', { className: 'avatar avatar--sm', style: { background: '#757575' } }, getInitials(c.name)),
      el('div', {},
        el('div', {}, c.name),
        el('div', { className: 'role-switcher__role' }, 'Client')
      )
    );
    panel.appendChild(btn);
  });

  // Admin section
  panel.appendChild(el('div', { className: 'role-switcher__heading', style: { marginTop: '8px' } }, 'Admin'));
  const isAdmin = state.currentRole === 'admin';
  panel.appendChild(el('button', {
    className: `role-switcher__option ${isAdmin ? 'role-switcher__option--active' : ''}`,
    onClick: () => {
      setState('currentUser', 'admin');
      setState('currentRole', 'admin');
      panel.classList.remove('open');
      renderNav();
      navigate('/admin/scoring');
    }
  },
    el('div', { className: 'avatar avatar--sm', style: { background: '#424242' } }, 'A'),
    el('div', {},
      el('div', {}, 'Admin'),
      el('div', { className: 'role-switcher__role' }, 'System Admin')
    )
  ));

  // Reset button
  panel.appendChild(el('div', { style: { borderTop: '1px solid #eee', marginTop: '8px', paddingTop: '8px' } },
    el('button', {
      className: 'role-switcher__option',
      onClick: () => {
        localStorage.removeItem('mowyourlane_state');
        location.reload();
      }
    }, '\u21BB Reset Demo Data')
  ));

  toggle.addEventListener('click', () => panel.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if (!container.contains(e.target)) panel.classList.remove('open');
  });

  container.appendChild(panel);
  container.appendChild(toggle);
}

function getCurrentUser(state) {
  if (state.currentRole === 'volunteer') return state.volunteers[state.currentUser] || { name: 'Unknown' };
  if (state.currentRole === 'client') return state.clients[state.currentUser] || { name: 'Unknown' };
  return { name: 'Admin' };
}
