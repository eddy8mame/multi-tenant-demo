import { subdomainSchema } from '@portals/core/tenants/schema';
import { buttonVariants } from '@portals/ui/components/button';

import { PROTOCOL, ROOT_DOMAIN } from '#/lib/subdomain';

export function TenantNotFound({ subdomain }: { subdomain: string }) {
  const canCreate = subdomainSchema.safeParse(subdomain).success;

  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-page-from to-page-to p-4 text-center'>
      <h1 className='text-4xl font-bold tracking-tight text-gray-900'>
        <span className='text-blue-600'>{subdomain}</span>.{ROOT_DOMAIN} doesn't
        exist
      </h1>
      <p className='mt-3 text-lg text-gray-600'>
        {canCreate
          ? "This subdomain hasn't been created yet."
          : "This subdomain isn't available."}
      </p>
      <a
        href={`${PROTOCOL}://${ROOT_DOMAIN}`}
        className={buttonVariants({ size: 'lg', className: 'mt-6 px-4' })}
      >
        {canCreate ? `Create ${subdomain}` : `Go to ${ROOT_DOMAIN}`}
      </a>
    </main>
  );
}
