import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { getRequestUrl, setCookie } from '@tanstack/react-start/server';
import z from 'zod';

import { createSession, redeemHandoff, SESSION_TTL } from '@portals/core/auth';
import { isDemoPassword } from '@portals/core/auth/demo-password';
import { getTenantBySubdomain } from '@portals/core/tenants';

import { SESSION_COOKIE } from '#/lib/auth';
import { extractSubdomain, PROTOCOL } from '#/lib/subdomain';

async function getRequestTenant() {
  const subdomain = extractSubdomain(getRequestUrl().hostname);
  return subdomain ? getTenantBySubdomain(subdomain) : null;
}

function setSessionCookie(sessionId: string) {
  setCookie(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: PROTOCOL === 'https',
    path: '/',
    maxAge: SESSION_TTL,
  });
}

export const redeemHandoffFn = createServerFn({ method: 'POST' })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    const tenant = await getRequestTenant();
    const sessionId = tenant && (await redeemHandoff(data.token, tenant.id));
    if (!sessionId) return { ok: false };

    setSessionCookie(sessionId);
    return { ok: true };
  });

export const loginFn = createServerFn({ method: 'POST' })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }) => {
    const tenant = await getRequestTenant();
    if (!tenant) throw notFound();
    if (!import.meta.env.DEV && !isDemoPassword(data.password)) {
      return { ok: false };
    }

    const sessionId = await createSession({
      userId: tenant.ownerUserId,
      tenantId: tenant.id,
    });
    setSessionCookie(sessionId);
    return { ok: true };
  });
