import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { createHandoff } from '@portals/core/auth';
import type { Session } from '@portals/core/auth';
import {
  createTenant,
  getTenantBySubdomain,
  updateTenant,
} from '@portals/core/tenants';
import {
  createTenantInput,
  updateTenantInput,
} from '@portals/core/tenants/schema';
import type {
  CreateTenantInput,
  UpdateTenantInput,
} from '@portals/core/tenants/schema';

import { authMiddleware } from '#/lib/auth';
import { PROTOCOL, ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantVmSchema } from '#/schema/tenants';

export const tenantQueries = {
  all: () => ['tenants'] as const,
  bySubdomain: (subdomain: string) =>
    queryOptions({
      queryKey: [...tenantQueries.all(), 'subdomain', subdomain] as const,
      queryFn: async () => {
        const tenant = await getTenantBySubdomainFn({ data: { subdomain } });
        if (!tenant) throw notFound();
        return tenant;
      },
      staleTime: 60_000,
    }),
};

export const tenantMutations = {
  create: () =>
    mutationOptions({
      mutationFn: (input: CreateTenantInput) => createTenantFn({ data: input }),
    }),
  update: () =>
    mutationOptions({
      mutationFn: (input: UpdateTenantInput) => updateTenantFn({ data: input }),
      onSuccess: (result, _input, _onMutateResult, { client }) => {
        if (!result.ok) return;
        client.setQueryData(
          tenantQueries.bySubdomain(result.tenant.subdomain).queryKey,
          result.tenant,
        );
      },
    }),
};

async function createHandoffUrl(
  subdomain: string,
  session: Session,
  page: 'home' | 'settings',
) {
  const token = await createHandoff(session);
  return `${PROTOCOL}://${subdomain}.${ROOT_DOMAIN}/auth/callback?token=${token}&page=${page}`;
}

export const createTenantFn = createServerFn({ method: 'POST' })
  .validator(createTenantInput)
  .handler(async ({ data }) => {
    const res = await createTenant(data);
    if (!res.ok) return res;

    const { id, ownerUserId, subdomain } = res.tenant;
    const redirectUrl = await createHandoffUrl(
      subdomain,
      { userId: ownerUserId, tenantId: id },
      'home',
    );
    return { ok: true as const, redirectUrl };
  });

export const getTenantBySubdomainFn = createServerFn()
  .validator(z.object({ subdomain: z.string() }))
  .handler(async ({ data }) => {
    const tenant = await getTenantBySubdomain(data.subdomain);
    return tenant && tenantVmSchema.parse(tenant);
  });

export const updateTenantFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(updateTenantInput)
  .handler(async ({ data, context }) => {
    if (data.id !== context.tenant.id) {
      return { ok: false as const, error: 'not-found' as const };
    }

    const res = await updateTenant(data);
    if (!res.ok) return res;

    const renamed = res.tenant.subdomain !== context.tenant.subdomain;
    return {
      ok: true as const,
      tenant: tenantVmSchema.parse(res.tenant),
      redirectUrl: renamed
        ? await createHandoffUrl(
            res.tenant.subdomain,
            context.session,
            'settings',
          )
        : null,
    };
  });
