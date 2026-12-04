export const PROTOCOL =
  process.env['NODE_ENV'] === 'production' ? 'https' : 'http';

export const ROOT_DOMAIN =
  import.meta.env['VITE_ROOT_DOMAIN'] ?? 'localhost:3100';

export const tenantUrl = (subdomain: string) =>
  `${PROTOCOL}://${subdomain}.${ROOT_DOMAIN}`;
