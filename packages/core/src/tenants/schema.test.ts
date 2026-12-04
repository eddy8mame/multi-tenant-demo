import {
  createTenantInput,
  hexColorSchema,
  emojiSchema,
  subdomainSchema,
  tenantIdSchema,
  tenantThemeSchema,
  updateTenantInput,
} from './schema';

function firstError(
  schema: { safeParse: (v: unknown) => unknown },
  value: unknown,
) {
  const result = schema.safeParse(value) as
    | { success: true }
    | { success: false; error: { issues: Array<{ message: string }> } };
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('Testing Schemas (subdomainSchema)', () => {
  it('trims and lowercases the name', () => {
    expect(subdomainSchema.parse('  Acme  ')).toBe('acme');
  });

  it.each(['abc', 'my-shop', 'shop2', '123', 'a-b-c'])('accepts %j', (name) => {
    expect(subdomainSchema.safeParse(name).success).toBe(true);
  });

  describe('length', () => {
    it('accepts exactly 3 and 63 characters', () => {
      expect(subdomainSchema.safeParse('a'.repeat(3)).success).toBe(true);
      expect(subdomainSchema.safeParse('a'.repeat(63)).success).toBe(true);
    });

    it('rejects fewer than 3 characters', () => {
      expect(firstError(subdomainSchema, 'ab')).toBe(
        'Must be at least 3 characters',
      );
    });

    it('rejects more than 63 characters (DNS label limit)', () => {
      expect(firstError(subdomainSchema, 'a'.repeat(64))).toBe(
        'Must be 63 characters or fewer',
      );
    });

    it('measures length after trimming', () => {
      expect(firstError(subdomainSchema, '  ab  ')).toBe(
        'Must be at least 3 characters',
      );
    });
  });

  it.each([
    ['leading hyphen', '-shop'],
    ['trailing hyphen', 'shop-'],
    ['underscore', 'my_shop'],
    ['dot', 'my.shop'],
    ['inner space', 'my shop'],
    ['non-ASCII letter', 'café'],
  ])('rejects a %s', (_label, name) => {
    expect(firstError(subdomainSchema, name)).toBe(
      'Use letters, numbers, and inner hyphens only',
    );
  });

  it.each(['www', 'admin', 'api', 'mail', 'staff', 'assistant'])(
    'rejects reserved name %j',
    (name) => {
      expect(firstError(subdomainSchema, name)).toBe(
        'That subdomain is reserved',
      );
    },
  );

  it('rejects reserved names regardless of case', () => {
    expect(firstError(subdomainSchema, 'ADMIN')).toBe(
      'That subdomain is reserved',
    );
  });
});

describe('Testing Schemas (emojiSchema)', () => {
  it.each([
    ['simple emoji', '😀'],
    ['flag', '🇺🇸'],
    ['keycap', '1️⃣'],
    ['skin tone modifier', '👍🏽'],
    ['ZWJ sequence', '👨‍👩‍👧‍👦'],
    ['text symbol with emoji presentation', '©️'],
  ])('accepts a %s', (_label, icon) => {
    expect(emojiSchema.safeParse(icon).success).toBe(true);
  });

  it('asks for an icon when empty', () => {
    expect(firstError(emojiSchema, '')).toBe('Pick an icon');
  });

  it.each([
    ['digit', '1'],
    ['hash', '#'],
    ['plain text symbol', '©'],
    ['letter plus emoji', 'a😀'],
    ['two emoji', '😀😀'],
    ['plain text', 'hello'],
  ])('rejects a %s', (_label, icon) => {
    expect(firstError(emojiSchema, icon)).toBe('Pick a single emoji');
  });
});

describe('hexColorSchema', () => {
  it.each(['#000000', '#ffffff', '#1a2b3c'])('accepts %j', (color) => {
    expect(hexColorSchema.safeParse(color).success).toBe(true);
  });

  it('lowercases the color', () => {
    expect(hexColorSchema.parse('#FFAA00')).toBe('#ffaa00');
  });

  it.each([
    ['missing hash', 'ffaa00'],
    ['short form', '#fa0'],
    ['alpha channel', '#ffaa0080'],
    ['non-hex digit', '#ggaa00'],
    ['color name', 'red'],
    ['css function', 'rgb(0, 0, 0)'],
    ['url injection', 'url(https://example.com)'],
  ])('rejects a %s', (_label, color) => {
    expect(firstError(hexColorSchema, color)).toBe(
      'Must be a hex color like #1a2b3c',
    );
  });
});

describe('Testing Schemas (tenantThemeSchema)', () => {
  it('accepts two hex colors', () => {
    expect(tenantThemeSchema.parse({ from: '#FFFFFF', to: '#000000' })).toEqual(
      {
        from: '#ffffff',
        to: '#000000',
      },
    );
  });

  it.each([
    ['from', { to: '#000000' }],
    ['to', { from: '#ffffff' }],
  ])('requires %s', (field, payload) => {
    const result = tenantThemeSchema.safeParse(payload);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });
});

describe('Testing Schemas (tenantIdSchema)', () => {
  it('accepts a generated UUID', () => {
    expect(tenantIdSchema.safeParse(crypto.randomUUID()).success).toBe(true);
  });

  it.each(['', 'acme', '123', 'not-a-uuid-at-all'])('rejects %j', (id) => {
    expect(tenantIdSchema.safeParse(id).success).toBe(false);
  });
});

const ID = '0b6f1c1e-6a3d-4a7e-9c2b-1f2e3d4c5b6a';
const THEME = { from: '#ffffff', to: '#000000' };

describe('Testing Schemas (createTenantInput)', () => {
  it('parses a valid payload and normalizes the name and colors', () => {
    expect(
      createTenantInput.parse({
        subdomain: ' Acme ',
        emoji: '😀',
        theme: { from: '#FFFFFF', to: '#000000' },
      }),
    ).toEqual({ subdomain: 'acme', emoji: '😀', theme: THEME });
  });

  it('does not accept an id from the client', () => {
    expect(
      createTenantInput.parse({
        id: ID,
        subdomain: 'acme',
        emoji: '😀',
        theme: THEME,
      }),
    ).not.toHaveProperty('id');
  });

  it.each([
    ['subdomain', { emoji: '😀', theme: THEME }],
    ['emoji', { subdomain: 'acme', theme: THEME }],
    ['theme', { subdomain: 'acme', emoji: '😀' }],
  ])('requires %s', (field, payload) => {
    const result = createTenantInput.safeParse(payload);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });
});

describe('Testing Schemas (updateTenantInput)', () => {
  it.each([
    ['subdomain', { subdomain: ' NewName ' }, { subdomain: 'newname' }],
    ['emoji', { emoji: '🚀' }, { emoji: '🚀' }],
    ['theme', { theme: THEME }, { theme: THEME }],
  ])('accepts a %s change on its own', (_label, change, expected) => {
    expect(updateTenantInput.parse({ id: ID, ...change })).toEqual({
      id: ID,
      ...expected,
    });
  });

  it('accepts several changes at once', () => {
    expect(
      updateTenantInput.parse({
        id: ID,
        subdomain: 'acme',
        emoji: '🚀',
        theme: THEME,
      }),
    ).toEqual({ id: ID, subdomain: 'acme', emoji: '🚀', theme: THEME });
  });

  it('requires an id', () => {
    const result = updateTenantInput.safeParse({ subdomain: 'acme' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['id']);
  });

  it('rejects an update with nothing to change', () => {
    expect(firstError(updateTenantInput, { id: ID })).toBe('Nothing to update');
  });

  it('validates each field it is given', () => {
    expect(firstError(updateTenantInput, { id: ID, subdomain: 'admin' })).toBe(
      'That subdomain is reserved',
    );
    expect(
      firstError(updateTenantInput, {
        id: ID,
        theme: { from: 'red', to: '#000000' },
      }),
    ).toBe('Must be a hex color like #1a2b3c');
  });
});
