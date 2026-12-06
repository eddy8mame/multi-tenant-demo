import { createServerFn } from '@tanstack/react-start';
import { setCookie } from '@tanstack/react-start/server';
import { z } from 'zod';

import { createStaffSession, SESSION_TTL } from '@portals/core/auth';
import { isDemoPassword } from '@portals/core/auth/demo-password';

import { SESSION_COOKIE } from '#/lib/auth';
import { PROTOCOL } from '#/lib/domain';

export const loginFn = createServerFn({ method: 'POST' })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }) => {
    if (!import.meta.env.DEV && !isDemoPassword(data.password)) {
      return { ok: false };
    }

    setCookie(SESSION_COOKIE, await createStaffSession(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: PROTOCOL === 'https',
      path: '/',
      maxAge: SESSION_TTL,
    });
    return { ok: true };
  });
