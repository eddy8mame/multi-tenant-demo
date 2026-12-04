import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';

import { redeemHandoffFn } from '../-operations';

export const Route = createFileRoute('/s/$subdomain/auth/callback')({
  validateSearch: z.object({
    token: z.string(),
    page: z.enum(['home', 'settings']).default('home'),
  }),
  beforeLoad: async ({ search, params }) => {
    const { ok } = await redeemHandoffFn({ data: { token: search.token } });
    if (!ok) throw redirect({ to: '/s/$subdomain/login', params });
    throw redirect({
      to:
        search.page === 'settings' ? '/s/$subdomain/settings' : '/s/$subdomain',
      params,
    });
  },
});
