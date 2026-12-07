import { useMutation } from '@tanstack/react-query';

import { Button } from '@portals/ui/components/button';

import { PROTOCOL, ROOT_DOMAIN } from '#/lib/domain';

import { logoutFn } from '../-operations';

export function DashboardHeader() {
  const logout = useMutation({
    mutationFn: () => logoutFn(),
    onSuccess: () => window.location.assign('/login'),
  });

  return (
    <div className='mb-8 flex items-center justify-between'>
      <h1 className='text-3xl font-semibold'>Subdomain Management</h1>
      <div className='flex items-center gap-4'>
        <a
          href={`${PROTOCOL}://${ROOT_DOMAIN}`}
          className='text-sm text-gray-500 transition-colors hover:text-gray-700'
        >
          {ROOT_DOMAIN}
        </a>
        {logout.error && (
          <p role='alert' className='text-sm text-red-700'>
            Couldn't log out. Please try again.
          </p>
        )}
        <Button
          variant='outline'
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          Log out
        </Button>
      </div>
    </div>
  );
}
