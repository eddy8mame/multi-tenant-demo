import { redirect } from '@tanstack/react-router';
import { createMiddleware } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

import { hasStaffSession } from '@portals/core/auth';

export const SESSION_COOKIE = 'staff_session';

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const sessionId = getCookie(SESSION_COOKIE);
    if (!sessionId || !(await hasStaffSession(sessionId))) {
      throw redirect({ to: '/login' });
    }

    return next();
  },
);
