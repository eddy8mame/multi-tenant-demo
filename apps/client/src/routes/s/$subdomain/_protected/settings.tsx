// routes/s/$subdomain/_protected/settings
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

import { ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantQueries } from '#/operations/tenants';
import {
  SubdomainNav,
  subdomainNavLinkClass,
} from '#/routes/s/$subdomain/-components/SubdomainNav';
import { TenantSettingsForm } from '#/routes/s/$subdomain/_protected/-components/TenantSettingsForm';

export const Route = createFileRoute('/s/$subdomain/_protected/settings')({
  component: TenantSettings,
});

function TenantSettings() {
  const { subdomain } = Route.useParams();
  const { data: tenant } = useSuspenseQuery(
    tenantQueries.bySubdomain(subdomain),
  );

  return (
    <>
      <SubdomainNav
        left={
          <Link
            to='/s/$subdomain'
            params={{ subdomain: tenant.subdomain }}
            className={subdomainNavLinkClass}
          >
            {tenant.subdomain}.{ROOT_DOMAIN}
          </Link>
        }
      />

      <div className='flex flex-1 items-center justify-center'>
        <div className='w-full max-w-md space-y-8'>
          <div className='text-center'>
            <h1 className='text-4xl font-semibold tracking-tight'>Settings</h1>
            <p className='mt-3 text-lg text-page-foreground/70'>
              Change your subdomain, icon, and theme
            </p>
          </div>

          <div className='rounded-lg bg-card p-6 text-card-foreground shadow-md'>
            <TenantSettingsForm key={tenant.id} tenant={tenant} />
          </div>
        </div>
      </div>
    </>
  );
}
