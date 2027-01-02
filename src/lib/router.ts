import {useCallback, useEffect, useState} from 'react';

export type Route =
  | {name: 'home'}
  | {name: 'guides'; slug: string}
  | {name: 'changelogs'};

export const DEFAULT_GUIDE_SLUG = 'getting-started';

export const GUIDE_SLUGS = new Set([
  'getting-started',
  'extension-hubs',
  'ytie-recommendations',
  'backups-and-profiles',
  'appearance-and-updates',
  'troubleshooting',
]);

export function parsePathname(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '') {
    return {name: 'home'};
  }

  if (clean === '/changelogs') {
    return {name: 'changelogs'};
  }

  if (clean === '/guides') {
    return {name: 'guides', slug: DEFAULT_GUIDE_SLUG};
  }

  if (clean.startsWith('/guides/')) {
    const rawSlug = clean.slice('/guides/'.length).split('/')[0] || '';
    const slug = GUIDE_SLUGS.has(rawSlug) ? rawSlug : DEFAULT_GUIDE_SLUG;
    return {name: 'guides', slug};
  }

  return {name: 'home'};
}

export function routeToPath(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'changelogs':
      return '/changelogs';
    case 'guides':
      return `/guides/${route.slug}`;
  }
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(() => {
    if (typeof window === 'undefined') return {name: 'home'};
    return parsePathname(window.location.pathname);
  });

  // Normalize /guides or unknown /guides/:bad-slug cleanly via replaceState on mount
  useEffect(() => {
    const pathname = window.location.pathname;
    const clean = pathname.replace(/\/+$/, '') || '/';
    if (clean === '/guides') {
      window.history.replaceState(null, '', `/guides/${DEFAULT_GUIDE_SLUG}${window.location.hash}`);
    } else if (clean.startsWith('/guides/')) {
      const rawSlug = clean.slice('/guides/'.length).split('/')[0] || '';
      if (!GUIDE_SLUGS.has(rawSlug)) {
        window.history.replaceState(null, '', `/guides/${DEFAULT_GUIDE_SLUG}`);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname));
      if (!window.location.hash) {
        window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string, options?: {replace?: boolean; hash?: string}) => {
    if (typeof window === 'undefined') return;
    const url = new URL(to, window.location.origin);
    const nextRoute = parsePathname(url.pathname);
    const targetHash = options?.hash ?? url.hash;
    const normalizedPath =
      url.pathname.replace(/\/+$/, '') === '/guides'
        ? `/guides/${DEFAULT_GUIDE_SLUG}`
        : url.pathname;
    const nextFull = `${normalizedPath}${targetHash}`;
    const currentFull = `${window.location.pathname}${window.location.hash}`;

    if (nextFull !== currentFull) {
      if (options?.replace) {
        window.history.replaceState(null, '', nextFull);
      } else {
        window.history.pushState(null, '', nextFull);
      }
    }

    setRoute(nextRoute);

    if (targetHash) {
      window.setTimeout(() => {
        const el = document.getElementById(targetHash.slice(1));
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      }, 40);
    } else {
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    }
  }, []);

  return {route, navigate};
}
