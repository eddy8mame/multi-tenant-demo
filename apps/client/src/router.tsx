import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';

import { getContext } from './integrations/tanstack-query/root-provider';
import { extractSubdomain } from './lib/subdomain';
import { routeTree } from './route-tree.gen';

export function getRouter() {
  const context = getContext();

  const router = createTanStackRouter({
    routeTree,
    rewrite: {
      input: ({ url }) => {
        const sub = extractSubdomain(url.hostname);
        const prefix = `/s/${sub}`;
        if (sub && !`${url.pathname}/`.startsWith(`${prefix}/`)) {
          url.pathname = `${prefix}${url.pathname === '/' ? '' : url.pathname}`;
        }
        return url;
      },

      output: ({ url }) => {
        const sub = extractSubdomain(url.hostname);
        const prefix = `/s/${sub}`;
        if (sub && url.pathname.startsWith(prefix)) {
          url.pathname = url.pathname.slice(prefix.length) || '/';
        }
        return url;
      },
    },
    context,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  });

  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
