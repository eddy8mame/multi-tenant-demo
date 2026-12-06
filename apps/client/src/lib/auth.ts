import { notFound, redirect } from '@tanstack/react-router';
import { createMiddleware } from '@tanstack/react-start';
import { getCookie, getRequestUrl } from '@tanstack/react-start/server';

import { getSession } from '@portals/core/auth';
import { getTenantBySubdomain } from '@portals/core/tenants';

import { extractSubdomain } from './subdomain';

export const SESSION_COOKIE = 'client_session';

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const subdomain = extractSubdomain(getRequestUrl().hostname);
    const tenant = subdomain ? await getTenantBySubdomain(subdomain) : null;
    if (!tenant) throw notFound();

    const sessionId = getCookie(SESSION_COOKIE);
    const session = sessionId ? await getSession(sessionId) : null;
    if (!session || session.tenantId !== tenant.id) {
      throw redirect({
        to: '/s/$subdomain/login',
        params: { subdomain: tenant.subdomain },
      });
    }

    return next({ context: { tenant, session } });
  },
);
