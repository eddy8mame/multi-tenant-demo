import { ZodError } from 'zod';

import {
  createTenant,
  deleteTenant,
  getTenantById,
  getTenantBySubdomain,
  listTenants,
  updateTenant,
} from './service';

/**
 * mock in-memory Upstash client, covers only Upstash hash
 * commands. Values are cloned in and out to mimic Upstash JSON
 * round trip (no shared object references)
 */
const fakeRedis = vi.hoisted(() => {
  const hashes = new Map<string, Map<string, unknown>>();
  const hash = (key: string) => {
    let h = hashes.get(key);
    if (!h) hashes.set(key, (h = new Map()));
    return h;
  };

  const commands = {
    hset: vi.fn(async (key: string, values: Record<string, unknown>) => {
      const h = hash(key);
      let added = 0;
      for (const [field, value] of Object.entries(values)) {
        if (!h.has(field)) added++;
        h.set(field, structuredClone(value));
      }
      return added;
    }),
    hsetnx: vi.fn(async (key: string, field: string, value: unknown) => {
      const h = hash(key);
      if (h.has(field)) return 0 as const;
      h.set(field, structuredClone(value));
      return 1 as const;
    }),
    hget: vi.fn(async (key: string, field: string) => {
      const value = hashes.get(key)?.get(field);
      return value === undefined ? null : structuredClone(value);
    }),
    // Upstash returns null (not {}) for a missing or empty hash.
    hgetall: vi.fn(async (key: string) => {
      const h = hashes.get(key);
      return h && h.size > 0 ? structuredClone(Object.fromEntries(h)) : null;
    }),
    hdel: vi.fn(async (key: string, ...fields: string[]) => {
      const h = hashes.get(key);
      return fields.filter((f) => h?.delete(f)).length;
    }),
  };

  /** MULTI/EXEC: queue chained commands, run them in order on exec() */
  const multi = vi.fn(() => {
    const queue: Array<() => Promise<unknown>> = [];
    const tx = {
      hset: (...args: Parameters<typeof commands.hset>) => {
        queue.push(() => commands.hset(...args));
        return tx;
      },
      hdel: (...args: Parameters<typeof commands.hdel>) => {
        queue.push(() => commands.hdel(...args));
        return tx;
      },
      exec: async () => {
        const results = [];
        for (const run of queue) results.push(await run());
        return results;
      },
    };
    return tx;
  });

  return { reset: () => hashes.clear(), ...commands, multi };
});

// replaces the actual Upstash client (no network calls and no env vars req)
vi.mock('../redis', () => ({ redis: fakeRedis }));

const NOW = new Date('2026-01-01T00:00:00Z');
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const THEME = { from: '#ffffff', to: '#000000' };
const OTHER_THEME = { from: '#ff0000', to: '#0000ff' };
const UNKNOWN_ID = '0b6f1c1e-6a3d-4a7e-9c2b-1f2e3d4c5b6a';

/** Creates tenant and returns tenant, fail test if creation fails. */
async function seed(subdomain = 'acme', emoji = '😀', theme = THEME) {
  const result = await createTenant({ subdomain, emoji, theme });
  if (!result.ok) throw new Error(`seed failed: ${result.error}`);
  return result.tenant;
}

beforeEach(() => {
  fakeRedis.reset();
  vi.clearAllMocks();
  vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Testing Tenancy (createTenant fn)', () => {
  it('stores the tenant under a generated id and returns it', async () => {
    const result = await createTenant({
      subdomain: 'acme',
      emoji: '😀',
      theme: THEME,
    });

    expect(result).toEqual({
      ok: true,
      tenant: {
        id: expect.stringMatching(UUID),
        subdomain: 'acme',
        emoji: '😀',
        theme: THEME,
        ownerUserId: expect.stringMatching(UUID),
        createdAt: NOW.getTime(),
      },
    });
  });

  it('makes the tenant reachable by both id and name', async () => {
    const tenant = await seed();

    expect(await getTenantById(tenant.id)).toEqual(tenant);
    expect(await getTenantBySubdomain('acme')).toEqual(tenant);
  });

  it('gives every tenant a different id', async () => {
    const a = await seed('first');
    const b = await seed('second');

    expect(a.id).not.toBe(b.id);
  });

  it('normalizes the name and colors before storing', async () => {
    const result = await createTenant({
      subdomain: '  Acme ',
      emoji: '😀',
      theme: { from: '#FFFFFF', to: '#000000' },
    });

    expect(result.ok && result.tenant).toMatchObject({
      subdomain: 'acme',
      theme: THEME,
    });
  });

  it('returns taken for an existing name and keeps the original tenant', async () => {
    const original = await seed('acme', '😀');

    const result = await createTenant({
      subdomain: 'acme',
      emoji: '🚀',
      theme: OTHER_THEME,
    });

    expect(result).toEqual({ ok: false, error: 'taken' });
    expect(await getTenantBySubdomain('acme')).toEqual(original);
    expect(await listTenants()).toHaveLength(1);
  });

  it('treats names differing only in case as the same name', async () => {
    await seed('acme');

    expect(
      await createTenant({ subdomain: 'ACME', emoji: '🚀', theme: THEME }),
    ).toEqual({ ok: false, error: 'taken' });
  });

  it.each([
    ['invalid name', { subdomain: '-bad', emoji: '😀', theme: THEME }],
    ['reserved name', { subdomain: 'admin', emoji: '😀', theme: THEME }],
    ['invalid emoji', { subdomain: 'acme', emoji: 'x', theme: THEME }],
    [
      'invalid color',
      { subdomain: 'acme', emoji: '😀', theme: { from: 'red', to: '#000000' } },
    ],
  ])('throws on %s without writing', async (_label, input) => {
    await expect(createTenant(input)).rejects.toBeInstanceOf(ZodError);
    expect(fakeRedis.hsetnx).not.toHaveBeenCalled();
    expect(fakeRedis.hset).not.toHaveBeenCalled();
  });
});

describe('Testing Tenancy (getTenantBySubdomain fn)', () => {
  it('returns null for an unknown name', async () => {
    expect(await getTenantBySubdomain('nobody')).toBeNull();
  });

  it('finds a tenant regardless of case', async () => {
    const tenant = await seed('acme');

    expect(await getTenantBySubdomain('ACME')).toEqual(tenant);
  });

  it('returns null when the subdomain points at a missing tenant', async () => {
    // a crash between claiming subdomain and writing record leaves this
    await fakeRedis.hsetnx('tenants:subdomains', 'ghost', UNKNOWN_ID);

    expect(await getTenantBySubdomain('ghost')).toBeNull();
  });

  it.each(['', 'a b', '-bad', 'x'.repeat(64)])(
    'returns null for invalid name %j without querying Redis',
    async (name) => {
      expect(await getTenantBySubdomain(name)).toBeNull();
      expect(fakeRedis.hget).not.toHaveBeenCalled();
    },
  );
});

describe('Testing Tenancy (getTenantById fn)', () => {
  it('returns null for an unknown id', async () => {
    expect(await getTenantById(UNKNOWN_ID)).toBeNull();
  });

  it.each(['', 'acme', '123'])(
    'returns null for invalid id %j without querying Redis',
    async (id) => {
      expect(await getTenantById(id)).toBeNull();
      expect(fakeRedis.hget).not.toHaveBeenCalled();
    },
  );
});

describe('Testing Tenancy (updateTenant)', () => {
  describe('rename', () => {
    it('moves the name and keeps the id', async () => {
      const tenant = await seed('acme');

      const result = await updateTenant({
        id: tenant.id,
        subdomain: 'acme-co',
      });

      expect(result).toEqual({
        ok: true,
        tenant: { ...tenant, subdomain: 'acme-co' },
      });
      expect(await getTenantBySubdomain('acme-co')).toEqual({
        ...tenant,
        subdomain: 'acme-co',
      });
      expect(await getTenantById(tenant.id)).toEqual({
        ...tenant,
        subdomain: 'acme-co',
      });
    });

    it('frees the old name immediately', async () => {
      const tenant = await seed('acme');
      await updateTenant({ id: tenant.id, subdomain: 'acme-co' });

      expect(await getTenantBySubdomain('acme')).toBeNull();

      const reclaimed = await createTenant({
        subdomain: 'acme',
        emoji: '🚀',
        theme: THEME,
      });
      expect(reclaimed).toMatchObject({
        ok: true,
        tenant: { subdomain: 'acme' },
      });
    });

    it('returns taken for a name another tenant has and changes nothing', async () => {
      const acme = await seed('acme');
      const globex = await seed('globex');

      const result = await updateTenant({
        id: acme.id,
        subdomain: 'globex',
        emoji: '🚀',
      });

      expect(result).toEqual({ ok: false, error: 'taken' });
      expect(await getTenantBySubdomain('acme')).toEqual(acme);
      expect(await getTenantBySubdomain('globex')).toEqual(globex);
    });

    it.each([
      ['the same name', 'acme'],
      ['a case-only change', 'ACME'],
    ])('treats %s as no rename', async (_label, subdomain) => {
      const tenant = await seed('acme');

      const result = await updateTenant({
        id: tenant.id,
        subdomain,
        emoji: '🚀',
      });

      expect(result).toEqual({ ok: true, tenant: { ...tenant, emoji: '🚀' } });
      expect(await getTenantBySubdomain('acme')).toEqual({
        ...tenant,
        emoji: '🚀',
      });
      expect(fakeRedis.hdel).not.toHaveBeenCalled();
    });
  });

  it('changes the theme and leaves everything else alone', async () => {
    const tenant = await seed('acme');

    const result = await updateTenant({ id: tenant.id, theme: OTHER_THEME });

    expect(result).toEqual({
      ok: true,
      tenant: { ...tenant, theme: OTHER_THEME },
    });
    expect(await getTenantBySubdomain('acme')).toEqual({
      ...tenant,
      theme: OTHER_THEME,
    });
    expect(fakeRedis.hsetnx).toHaveBeenCalledTimes(1); // only the seed's claim
  });

  it('changes the emoji', async () => {
    const tenant = await seed('acme', '😀');

    await updateTenant({ id: tenant.id, emoji: '🚀' });

    expect((await getTenantById(tenant.id))?.emoji).toBe('🚀');
  });

  it('applies several changes at once', async () => {
    const tenant = await seed('acme');

    await updateTenant({
      id: tenant.id,
      subdomain: 'acme-co',
      emoji: '🚀',
      theme: OTHER_THEME,
    });

    expect(await getTenantBySubdomain('acme-co')).toEqual({
      ...tenant,
      subdomain: 'acme-co',
      emoji: '🚀',
      theme: OTHER_THEME,
    });
  });

  it('never changes id or createdAt', async () => {
    const tenant = await seed('acme');
    vi.advanceTimersByTime(5000);

    await updateTenant({ id: tenant.id, subdomain: 'acme-co' });

    expect(await getTenantBySubdomain('acme-co')).toMatchObject({
      id: tenant.id,
      createdAt: tenant.createdAt,
    });
  });

  it('returns not-found for an unknown id without writing', async () => {
    const result = await updateTenant({ id: UNKNOWN_ID, subdomain: 'acme' });

    expect(result).toEqual({ ok: false, error: 'not-found' });
    expect(fakeRedis.hsetnx).not.toHaveBeenCalled();
    expect(fakeRedis.hset).not.toHaveBeenCalled();
  });

  it.each([
    ['nothing to change', { id: UNKNOWN_ID }],
    ['invalid id', { id: 'acme', subdomain: 'acme' }],
    ['reserved name', { id: UNKNOWN_ID, subdomain: 'admin' }],
    [
      'invalid color',
      { id: UNKNOWN_ID, theme: { from: 'red', to: '#000000' } },
    ],
  ])('throws on %s without touching Redis', async (_label, input) => {
    await expect(updateTenant(input)).rejects.toBeInstanceOf(ZodError);
    expect(fakeRedis.hget).not.toHaveBeenCalled();
  });
});

describe('Testing Tenancy (listTenants fn)', () => {
  it('returns an empty list when none exist', async () => {
    expect(await listTenants()).toEqual([]);
  });

  it('returns every tenant, newest first', async () => {
    const first = await seed('first');
    vi.advanceTimersByTime(1000);
    const second = await seed('second');

    expect(await listTenants()).toEqual([second, first]);
  });

  it('lists a renamed tenant once, under its new name', async () => {
    const tenant = await seed('acme');
    await updateTenant({ id: tenant.id, subdomain: 'acme-co' });

    expect(await listTenants()).toEqual([{ ...tenant, subdomain: 'acme-co' }]);
  });
});

describe('Testing Tenancy (deleteTenant fn)', () => {
  it('removes the tenant and frees its name', async () => {
    const tenant = await seed('acme');

    await deleteTenant(tenant.id);

    expect(await getTenantById(tenant.id)).toBeNull();
    expect(await getTenantBySubdomain('acme')).toBeNull();
    expect(
      await createTenant({ subdomain: 'acme', emoji: '🚀', theme: THEME }),
    ).toMatchObject({
      ok: true,
    });
  });

  it('leaves other tenants alone', async () => {
    const acme = await seed('acme');
    const globex = await seed('globex');

    await deleteTenant(acme.id);

    expect(await listTenants()).toEqual([globex]);
  });

  it('does nothing for an unknown id', async () => {
    await expect(deleteTenant(UNKNOWN_ID)).resolves.toBeUndefined();
  });
});
