import z from 'zod';

import { redis } from '../redis';

export const sessionSchema = z.object({ userId: z.uuid(), tenantId: z.uuid() });

export type Session = z.infer<typeof sessionSchema>;

const storedSessionSchema = sessionSchema.extend({ expiresAt: z.number() });

// session max time until logout
export const SESSION_TTL = 60 * 60 * 1;
// session max idle time until logout
export const SESSION_IDLE_TTL = 60 * 4;

export async function createHandoff(session: Session) {
  const token = crypto.randomUUID();
  await redis.set(`handoff:${token}`, session, { ex: 60 });
  return token;
}

export async function redeemHandoff(
  token: string,
  tenantId: string,
): Promise<string | null> {
  const session = await redis.getdel<Session>(`handoff:${token}`);
  if (!session || session.tenantId !== tenantId) return null;

  return createSession(session);
}

export async function createSession(session: Session): Promise<string> {
  const sessionId = crypto.randomUUID();
  const expiresAt = Date.now() + SESSION_TTL * 1000;
  await redis.set(
    `sessions:${sessionId}`,
    { ...session, expiresAt },
    { ex: SESSION_IDLE_TTL },
  );
  return sessionId;
}

export async function getSession(sessionId: string) {
  const session = await redis.get(`sessions:${sessionId}`);
  return storedSessionSchema.safeParse(session).data ?? null;
}

export async function keepSessionAlive(sessionId: string): Promise<boolean> {
  const session = await getSession(sessionId);
  if (!session) return false;

  const key = `sessions:${sessionId}`;
  const idleExpiresAt = Date.now() + SESSION_IDLE_TTL * 1000;
  const extended = await redis.pexpireat(
    key,
    Math.min(idleExpiresAt, session.expiresAt),
  );
  return extended === 1;
}

export async function deleteSession(sessionId: string): Promise<void> {
  await redis.del(`sessions:${sessionId}`);
}

export async function createStaffSession(): Promise<string> {
  const sessionId = crypto.randomUUID();
  await redis.set(`staff-sessions:${sessionId}`, true, { ex: SESSION_TTL });
  return sessionId;
}

export async function hasStaffSession(sessionId: string): Promise<boolean> {
  return (await redis.get(`staff-sessions:${sessionId}`)) === true;
}

export async function deleteStaffSession(sessionId: string): Promise<void> {
  await redis.del(`staff-sessions:${sessionId}`);
}
