import { afterEach, describe, expect, it, vi } from 'vitest';

import { isDemoPassword } from './demo-password';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Testing Demo Password (isDemoPassword fn)', () => {
  it('accepts the configured password', () => {
    vi.stubEnv('DEMO_PASSWORD', 'correct-horse');

    expect(isDemoPassword('correct-horse')).toBe(true);
  });

  it('rejects any other password', () => {
    vi.stubEnv('DEMO_PASSWORD', 'correct-horse');

    expect(isDemoPassword('correct-hors')).toBe(false);
    expect(isDemoPassword('')).toBe(false);
  });

  it.each([undefined, ''])('rejects everything when it is %j', (value) => {
    vi.stubEnv('DEMO_PASSWORD', value);

    expect(isDemoPassword('')).toBe(false);
    expect(isDemoPassword('undefined')).toBe(false);
  });
});
