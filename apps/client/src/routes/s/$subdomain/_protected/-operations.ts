import { createServerFn } from '@tanstack/react-start';
import { deleteCookie, getCookie } from '@tanstack/react-start/server';

import { deleteSession, keepSessionAlive } from '@portals/core/auth';

import { authMiddleware, SESSION_COOKIE } from '#/lib/auth';

export const requireSessionFn = createServerFn()
  .middleware([authMiddleware])
  .handler(() => null);

export const keepAliveFn = createServerFn({ method: 'POST' }).handler(() => {
  const sessionId = getCookie(SESSION_COOKIE);
  return sessionId ? keepSessionAlive(sessionId) : false;
});

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const sessionId = getCookie(SESSION_COOKIE);
  if (sessionId) await deleteSession(sessionId);
  deleteCookie(SESSION_COOKIE, { path: '/' });
});
