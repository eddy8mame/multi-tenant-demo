import { createHash, timingSafeEqual } from 'node:crypto';

const hash = (value: string) => createHash('sha256').update(value).digest();

export function isDemoPassword(password: string): boolean {
  const expected = process.env['DEMO_PASSWORD'];
  return !!expected && timingSafeEqual(hash(password), hash(expected));
}
