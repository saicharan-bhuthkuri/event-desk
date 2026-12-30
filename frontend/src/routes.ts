export type PageRoute =
  | 'home'
  | 'events'
  | 'event-detail'
  | 'event-register'
  | 'circulars'
  | 'verify'
  | 'features'
  | 'solutions'
  | 'templates'
  | 'resources'
  | 'live-desk'
  | 'workflow'
  | 'login'
  | 'dashboard'
  | 'admin'
  | 'gallery'
  | 'partners'
  | 'about'
  | 'faq'
  | 'contact'
  | 'get-started'
  | 'privacy'
  | 'terms'
  | 'refund-policy';

export interface ParsedRoute {
  route: PageRoute;
  param?: string;
}

const STATIC_ROUTES = new Set<PageRoute>([
  'home',
  'events',
  'circulars',
  'verify',
  'features',
  'solutions',
  'templates',
  'resources',
  'live-desk',
  'workflow',
  'login',
  'dashboard',
  'admin',
  'gallery',
  'partners',
  'about',
  'faq',
  'contact',
  'get-started',
  'privacy',
  'terms',
  'refund-policy',
]);

export function parseRouteFromHash(): ParsedRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };

  const lower = raw.toLowerCase();
  if (lower.startsWith('events/')) {
    const rest = raw.slice('events/'.length).trim();
    if (rest.toLowerCase().endsWith('/register')) {
      const slug = rest.slice(0, -'/register'.length).trim();
      if (slug) return { route: 'event-register', param: slug };
    }
    if (rest) return { route: 'event-detail', param: rest };
    return { route: 'events' };
  }

  if (STATIC_ROUTES.has(lower as PageRoute)) {
    return { route: lower as PageRoute };
  }
  return { route: 'home' };
}

export function routeToHash(route: PageRoute, param?: string): string {
  if (route === 'home') return '#/';
  if (route === 'event-detail' && param) return `#/events/${param}`;
  if (route === 'event-register' && param) return `#/events/${param}/register`;
  return `#/${route}`;
}
