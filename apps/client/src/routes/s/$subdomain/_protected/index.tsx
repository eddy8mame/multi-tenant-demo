import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

import { ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantQueries } from '#/operations/tenants';
import {
  SubdomainNav,
  subdomainNavLinkClass,
} from '#/routes/s/$subdomain/-components/SubdomainNav';

import { LogoutButton } from './-components/LogoutButton';

export const Route = createFileRoute('/s/$subdomain/_protected/')({
  component: TenantHome,
});

function TenantHome() {
  const { subdomain } = Route.useParams();

  const { data: tenant } = useSuspenseQuery(
    tenantQueries.bySubdomain(subdomain),
  );

  return (
    <>
      <SubdomainNav
        left={<LogoutButton />}
        right={
          <Link
            to='/s/$subdomain/settings'
            params={{ subdomain: tenant.subdomain }}
            className={subdomainNavLinkClass}
          >
            settings
          </Link>
        }
      />

      <div className='flex flex-1 items-center justify-center'>
        <div className='text-center'>
          <div className='mb-6 text-9xl'>{tenant.emoji}</div>
          <h1 className='text-4xl font-semibold tracking-tight'>
            Welcome to {tenant.subdomain}.{ROOT_DOMAIN}
          </h1>
          <p className='mt-3 text-lg text-page-foreground/70'>
            This is your custom subdomain page
          </p>
        </div>
      </div>
    </>
  );
}
