import { z } from 'zod';

const RESERVED = ['www', 'admin', 'api', 'mail', 'staff', 'assistant'];

const SINGLE_EMOJI = new RegExp('^\\p{RGI_Emoji}$', 'v');

/** the tenant's subdomain (`acme` → acme.example.com). unique; can change. */
export const subdomainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Must be at least 3 characters')
  .max(63, 'Must be 63 characters or fewer')
  .regex(
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
    'Use letters, numbers, and inner hyphens only',
  )
  .refine((s: string) => !RESERVED.includes(s), 'That subdomain is reserved');

export const emojiSchema = z
  .string()
  .min(1, 'Pick an icon')
  .regex(SINGLE_EMOJI, 'Pick a single emoji');

/**
 * six-digit hex only (what both color pickers emit). strict on purpose: the
 * value ends up in `style` attribute, free-form CSS such as `url(...)`
 * a potential vulnerability
 */
export const hexColorSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^#[0-9a-f]{6}$/, 'Must be a hex color like #1a2b3c');

export const tenantThemeSchema = z.object({
  from: hexColorSchema,
  to: hexColorSchema,
});

/** never shown in URLs */
export const tenantIdSchema = z.uuid();

/** no `id`: server generated, client doesn't/can't choose one */
export const createTenantInput = z.object({
  subdomain: subdomainSchema,
  emoji: emojiSchema,
  theme: tenantThemeSchema,
});

export const updateTenantInput = z
  .object({
    id: tenantIdSchema,
    subdomain: subdomainSchema.optional(),
    emoji: emojiSchema.optional(),
    theme: tenantThemeSchema.optional(),
  })
  .refine(
    ({ subdomain, emoji, theme }) =>
      subdomain !== undefined || emoji !== undefined || theme !== undefined,
    'Nothing to update',
  );

export const tenantSchema = z.object({
  id: tenantIdSchema,
  subdomain: subdomainSchema,
  emoji: emojiSchema,
  theme: tenantThemeSchema,
  ownerUserId: z.uuid(),
  createdAt: z.number().int(),
});

export type TenantTheme = z.infer<typeof tenantThemeSchema>;
export type CreateTenantInput = z.infer<typeof createTenantInput>;
export type UpdateTenantInput = z.infer<typeof updateTenantInput>;
export type Tenant = z.infer<typeof tenantSchema>;

/** Color picker's starting value */
export const DEFAULT_THEME: TenantTheme = { from: '#eff6ff', to: '#ffffff' };
