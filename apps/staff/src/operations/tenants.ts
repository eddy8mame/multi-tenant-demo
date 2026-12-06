import { queryOptions, mutationOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { deleteTenant, listTenants } from '@portals/core/tenants';
import { tenantIdSchema } from '@portals/core/tenants/schema';

import { authMiddleware } from '#/lib/auth';

export const tenantQueries = {
  all: () => ['tenants'] as const,
  list: () =>
    queryOptions({
      queryKey: [...tenantQueries.all(), 'list'] as const,
      queryFn: () => listTenantsFn(),
      staleTime: 60_000,
    }),
};

export const tenantMutations = {
  delete: () =>
    mutationOptions({
      mutationFn: (id: string) => deleteTenantFn({ data: { id } }),
      onSuccess: (_result, _id, _onMutateResult, { client }) =>
        client.invalidateQueries({ queryKey: tenantQueries.all() }),
    }),
};

export const listTenantsFn = createServerFn()
  .middleware([authMiddleware])
  .handler(() => listTenants());

export const deleteTenantFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ id: tenantIdSchema }))
  .handler(({ data }) => deleteTenant(data.id));
