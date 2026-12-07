import { createFileRoute } from '@tanstack/react-router';

import { ROOT_DOMAIN } from '#/lib/subdomain';
import { SubdomainForm } from '#/routes/-components/SubdomainForm';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-page-from to-page-to p-4 text-page-foreground'>
      <div className='w-full max-w-md space-y-8'>
        <div className='text-center'>
          <h1 className='text-4xl tracking-tight text-gray-900 font-semibold'>
            {ROOT_DOMAIN}
          </h1>
          <p className='mt-3 text-lg text-gray-600'>
            Create your own subdomain with a custom emoji
          </p>
        </div>

        <div className='mt-8 rounded-lg bg-card p-6 shadow-md'>
          <SubdomainForm />
        </div>
      </div>
    </main>
  );
}
