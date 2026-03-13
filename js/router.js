// Hash-based SPA router
const routes = [];
let notFoundHandler = null;

export function addRoute(pattern, handler) {
  // Convert :param patterns to regex
  const paramNames = [];
  const regexStr = pattern.replace(/:([^/]+)/g, (_, name) => {
    paramNames.push(name);
    return '([^/]+)';
  });
  routes.push({
    pattern,
    regex: new RegExp(`^${regexStr}$`),
    paramNames,
    handler
  });
}

export function setNotFound(handler) {
  notFoundHandler = handler;
}

export function navigate(path) {
  window.location.hash = path;
}

export function getCurrentPath() {
  return window.location.hash.slice(1) || '/';
}

export function initRouter() {
  function handleRoute() {
    const path = getCurrentPath();
    const container = document.getElementById('app');
    if (!container) return;

    for (const route of routes) {
      const match = path.match(route.regex);
      if (match) {
        const params = {};
        route.paramNames.forEach((name, i) => {
          params[name] = match[i + 1];
        });
        container.innerHTML = '';
        route.handler(container, params);
        // Update nav active state
        document.querySelectorAll('.nav__link').forEach(link => {
          const href = link.getAttribute('data-route');
          link.classList.toggle('nav__link--active',
            href === path || (href !== '/' && path.startsWith(href))
          );
        });
        return;
      }
    }
    if (notFoundHandler) {
      container.innerHTML = '';
      notFoundHandler(container);
    }
  }

  window.addEventListener('hashchange', handleRoute);
  // Initial route
  handleRoute();
}
