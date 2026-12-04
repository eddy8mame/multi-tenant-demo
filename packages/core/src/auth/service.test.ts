import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createHandoff,
  createSession,
  createStaffSession,
  deleteSession,
  deleteStaffSession,
  getSession,
  hasStaffSession,
  keepSessionAlive,
  redeemHandoff,
  SESSION_IDLE_TTL,
  SESSION_TTL,
} from './service';

const fakeRedis = vi.hoisted(() => {
  const entries = new Map<string, { value: unknown; expiresAt: number }>();

  const get = async (key: string) => {
    const entry = entries.get(key);
    if (!entry || entry.expiresAt <= Date.now()) return null;
    return structuredClone(entry.value);
  };
  const del = async (key: string) => Number(entries.delete(key));

  return {
    reset: () => entries.clear(),
    get,
    del,
    getdel: async (key: string) => {
      const value = await get(key);
      await del(key);
      return value;
    },
    set: async (key: string, value: unknown, { ex }: { ex: number }) => {
      entries.set(key, {
        value: structuredClone(value),
        expiresAt: Date.now() + ex * 1000,
      });
      return 'OK';
    },
    pexpireat: async (key: string, expiresAt: number) => {
      const entry = entries.get(key);
      if (!entry || entry.expiresAt <= Date.now()) return 0;
      entry.expiresAt = expiresAt;
      return 1;
    },
  };
});

vi.mock('../redis', () => ({ redis: fakeRedis }));

const SESSION = {
  userId: '0b6f1c1e-6a3d-4a7e-9c2b-1f2e3d4c5b6a',
  tenantId: '7d0c2f4b-8e1a-4c53-b6f7-2a9d5e3c1b08',
};
const OTHER_TENANT_ID = 'c4a1e9d2-5b37-4f60-8a2c-6e0f9b7d3a15';

const advance = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);
const stored = (id: string) => fakeRedis.get(`sessions:${id}`);

beforeEach(() => {
  fakeRedis.reset();
  vi.useFakeTimers({ now: new Date('2026-01-01T00:00:00Z') });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Testing Auth Handoff (redeemHandoff fn)', () => {
  it('starts a session for the handed-off user', async () => {
    const id = await redeemHandoff(
      await createHandoff(SESSION),
      SESSION.tenantId,
    );

    expect(await stored(id!)).toMatchObject(SESSION);
  });

  it('works only once', async () => {
    const token = await createHandoff(SESSION);
    await redeemHandoff(token, SESSION.tenantId);

    expect(await redeemHandoff(token, SESSION.tenantId)).toBeNull();
  });

  it('rejects a token for another tenant', async () => {
    const token = await createHandoff(SESSION);

    expect(await redeemHandoff(token, OTHER_TENANT_ID)).toBeNull();
  });
});

describe('Testing Sessions (session expiration)', () => {
  it('ends an idle session', async () => {
    const id = await createSession(SESSION);

    advance(SESSION_IDLE_TTL - 1);
    expect(await stored(id)).not.toBeNull();

    advance(1);
    expect(await stored(id)).toBeNull();
    expect(await keepSessionAlive(id)).toBe(false);
  });

  it('restarts the idle time when kept alive', async () => {
    const id = await createSession(SESSION);

    advance(SESSION_IDLE_TTL - 1);
    expect(await keepSessionAlive(id)).toBe(true);

    advance(SESSION_IDLE_TTL - 1);
    expect(await stored(id)).not.toBeNull();

    advance(1);
    expect(await stored(id)).toBeNull();
  });

  it('ends at the maximum length even when kept alive', async () => {
    const id = await createSession(SESSION);

    for (let elapsed = 60; elapsed < SESSION_TTL; elapsed += 60) {
      advance(60);
      expect(await keepSessionAlive(id)).toBe(true);
    }

    advance(60);
    expect(await stored(id)).toBeNull();
    expect(await keepSessionAlive(id)).toBe(false);
  });

  it('does not extend a session saved without a maximum length', async () => {
    await fakeRedis.set('sessions:old', SESSION, { ex: SESSION_TTL });

    expect(await keepSessionAlive('old')).toBe(false);
  });
});

describe('Testing Sessions (deleteSession fn)', () => {
  it('ends the session', async () => {
    const id = await createSession(SESSION);
    await deleteSession(id);

    expect(await stored(id)).toBeNull();
    expect(await keepSessionAlive(id)).toBe(false);
  });
});

describe('Testing Sessions (staff sessions)', () => {
  it('ends after the maximum length', async () => {
    const id = await createStaffSession();

    advance(SESSION_TTL - 1);
    expect(await hasStaffSession(id)).toBe(true);

    advance(1);
    expect(await hasStaffSession(id)).toBe(false);
  });

  it('ends when deleted', async () => {
    const id = await createStaffSession();
    await deleteStaffSession(id);

    expect(await hasStaffSession(id)).toBe(false);
  });

  it('rejects a client session', async () => {
    const id = await createSession(SESSION);

    expect(await hasStaffSession(id)).toBe(false);
  });

  it('does not work as a client session', async () => {
    const id = await createStaffSession();

    expect(await getSession(id)).toBeNull();
  });
});
