import type { ReactNode } from 'react';

export const subdomainNavLinkClass =
  'text-sm text-page-foreground/70 transition-colors hover:text-page-foreground';

interface SubdomainNavProps {
  left?: ReactNode;
  right?: ReactNode;
}
export function SubdomainNav({ left, right }: SubdomainNavProps) {
  return (
    <nav aria-label='Subdomain' className='flex items-center justify-between'>
      <div>{left}</div>
      <div>{right}</div>
    </nav>
  );
}
