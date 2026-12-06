import type { z } from 'zod';

import { tenantSchema } from '@portals/core/tenants/schema';

export const tenantVmSchema = tenantSchema.omit({ ownerUserId: true });

export type TenantVm = z.infer<typeof tenantVmSchema>;
