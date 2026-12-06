import { useMutation } from '@tanstack/react-query';

import { subdomainNavLinkClass } from '#/routes/s/$subdomain/-components/SubdomainNav';

import { logoutFn } from '../-operations';

export function LogoutButton() {
  const logout = useMutation({
    mutationFn: () => logoutFn(),
    onSuccess: () => window.location.assign('/login'),
  });

  return (
    <div className='flex items-center gap-4'>
      <button
        type='button'
        className={`${subdomainNavLinkClass} cursor-pointer`}
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        log out
      </button>
      {logout.error && (
        <p role='alert' className='text-sm'>
          Couldn't log out. Please try again.
        </p>
      )}
    </div>
  );
}
