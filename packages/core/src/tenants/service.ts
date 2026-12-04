import { redis } from '../redis';
import {
  createTenantInput,
  subdomainSchema,
  tenantIdSchema,
  updateTenantInput,
  type CreateTenantInput,
  type Tenant,
  type UpdateTenantInput,
} from './schema';

/** id → Tenant; id never changes, but tenant subdomain can */
const TENANTS = 'tenants';
/** subdomain → id; request with subdomain, i.e `acme.example.com` can find tenant,
 * and `hsetnx` on it is the atomic "is this subdomain free?" check */
const SUBDOMAINS = 'tenants:subdomains';

export type TenantError = 'taken' | 'not-found';

export type TenantResult =
  { ok: true; tenant: Tenant } | { ok: false; error: TenantError };

/** atomically claims `subdomain` for `id`, false when another tenant has it */
async function claimSubdomain(subdomain: string, id: string): Promise<boolean> {
  return (await redis.hsetnx(SUBDOMAINS, subdomain, id)) === 1;
}

// create the tenant
export async function createTenant(
  raw: CreateTenantInput,
): Promise<TenantResult> {
  // parse raw createTenant input with zod schema
  const input = createTenantInput.parse(raw);
  // declare tenant, type as Tenant
  const tenant: Tenant = {
    // assign tenant prop, key id value random UUID
    id: crypto.randomUUID(),
    // assign tenant props, subdomain, emoji, & theme
    ...input,
    // assign ownerUserId prop
    ownerUserId: crypto.randomUUID(),
    // assign tenant prop, key createdAt value Date.now()
    createdAt: Date.now(),
  };

  // claim the subdomain before writing the record. A crash in between leaves
  // a subdomain pointing at nothing, which getTenantBySubdomain treats as
  // "no tenant".

  // claim subdomain for tenant before writing the record;
  if (!(await claimSubdomain(tenant.subdomain, tenant.id))) {
    return { ok: false, error: 'taken' };
  }
  // write record
  await redis.hset(TENANTS, { [tenant.id]: tenant });
  // return object with props key ok, value boolean, key tenant, value object with tenant props
  return { ok: true, tenant };
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  const parsed = tenantIdSchema.safeParse(id);
  if (!parsed.success) return null;

  return (await redis.hget<Tenant>(TENANTS, parsed.data)) ?? null;
}

export async function getTenantBySubdomain(
  subdomain: string,
): Promise<Tenant | null> {
  const parsed = subdomainSchema.safeParse(subdomain);
  if (!parsed.success) return null;

  const id = await redis.hget<string>(SUBDOMAINS, parsed.data);
  return id ? getTenantById(id) : null;
}

export async function updateTenant(
  raw: UpdateTenantInput,
): Promise<TenantResult> {
  const { id, ...changes } = updateTenantInput.parse(raw);

  const current = await getTenantById(id);
  if (!current) return { ok: false, error: 'not-found' };

  const newSubdomain = changes.subdomain;
  const renaming =
    newSubdomain !== undefined && newSubdomain !== current.subdomain;

  // claim the new subdomain first: if subdomain taken, nothing gets written
  if (renaming && !(await claimSubdomain(newSubdomain, id))) {
    return { ok: false, error: 'taken' };
  }

  const tenant: Tenant = { ...current, ...changes } as Tenant;

  // write record, then release old subdomain. a crash in between
  // leaves both subdomains pointing at the tenant, never neither
  const tx = redis.multi().hset(TENANTS, { [id]: tenant });
  if (renaming) tx.hdel(SUBDOMAINS, current.subdomain);
  await tx.exec();

  return { ok: true, tenant };
}

export async function listTenants(): Promise<Tenant[]> {
  const all = await redis.hgetall<Record<string, Tenant>>(TENANTS);
  return Object.values(all ?? {}).sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteTenant(id: string): Promise<void> {
  const tenant = await getTenantById(id);
  if (!tenant) return;

  await redis
    .multi()
    .hdel(SUBDOMAINS, tenant.subdomain)
    .hdel(TENANTS, id)
    .exec();
}
