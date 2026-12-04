import { tenantSchema } from '@portals/core/tenants/schema';
import type { z } from 'zod';

export const tenantVmSchema = tenantSchema.omit({ ownerUserId: true });

export type TenantVm = z.infer<typeof tenantVmSchema>;
