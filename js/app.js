import { addRoute, initRouter, setNotFound } from './router.js';
import { initState } from './state.js';
import { mockData } from './mock-data.js';
import { renderNav, renderRoleSwitcher } from './components/nav.js';
import { el } from './utils.js';

// Pages
import { render as renderDashboard } from './pages/dashboard.js';
import { render as renderFindTask } from './pages/find-task.js';
import { render as renderHomeTeam } from './pages/home-team.js';
import { render as renderEtiquette } from './pages/etiquette.js';
import { render as renderAdminScoring } from './pages/admin-scoring.js';

// Initialize state with mock data
initState(mockData);

// Setup routes
addRoute('/', renderDashboard);
addRoute('/find-task', renderFindTask);
addRoute('/home-team/:taskId', renderHomeTeam);
addRoute('/etiquette/:clientId', renderEtiquette);
addRoute('/admin/scoring', renderAdminScoring);

setNotFound((container) => {
  container.appendChild(el('div', { className: 'page empty-state' },
    el('div', { className: 'empty-state__icon' }, '\uD83D\uDD0D'),
    el('div', { className: 'empty-state__text' }, 'Page not found'),
    el('a', { href: '#/', className: 'btn btn--primary', style: { marginTop: '16px' } }, 'Go Home')
  ));
});

// Render nav and role switcher
renderNav();
renderRoleSwitcher();

// Initialize router
initRouter();

// Default route
if (!window.location.hash) {
  window.location.hash = '#/';
}
