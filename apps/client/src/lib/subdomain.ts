export const PROTOCOL: string =
  process.env['NODE_ENV'] === 'production' ? 'https' : 'http';

export const ROOT_DOMAIN: string =
  import.meta.env['VITE_ROOT_DOMAIN'] ?? 'localhost:3100';

export const ROOT_HOSTNAME = ROOT_DOMAIN.replace(/:\d+$/, '');

export function extractSubdomain(hostname: string): string | null {
  if (hostname.endsWith('.localhost')) return hostname.split('.')[0] ?? null;

  if (hostname.includes('---') && hostname.endsWith('.vercel.app')) {
    return hostname.split('---')[0] ?? null;
  }

  if (
    hostname !== ROOT_HOSTNAME &&
    hostname !== `www.${ROOT_HOSTNAME}` &&
    hostname.endsWith(`.${ROOT_HOSTNAME}`)
  ) {
    return hostname.slice(0, -(ROOT_HOSTNAME.length + 1));
  }
  return null;
}
