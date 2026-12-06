import { createServerFn } from '@tanstack/react-start';
import { deleteCookie, getCookie } from '@tanstack/react-start/server';

import { deleteStaffSession } from '@portals/core/auth';

import { authMiddleware, SESSION_COOKIE } from '#/lib/auth';

export const requireSessionFn = createServerFn()
  .middleware([authMiddleware])
  .handler(() => null);

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const sessionId = getCookie(SESSION_COOKIE);
  if (sessionId) await deleteStaffSession(sessionId);
  deleteCookie(SESSION_COOKIE, { path: '/' });
});
