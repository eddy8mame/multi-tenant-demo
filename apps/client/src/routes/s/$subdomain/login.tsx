import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { Button } from '@portals/ui/components/button';
import { Input } from '@portals/ui/components/input';
import { Spinner } from '@portals/ui/components/spinner';

import { PROTOCOL, ROOT_DOMAIN } from '#/lib/subdomain';
import {
  SubdomainNav,
  subdomainNavLinkClass,
} from '#/routes/s/$subdomain/-components/SubdomainNav';

import { loginFn } from './-operations';

export const Route = createFileRoute('/s/$subdomain/login')({
  component: Login,
});

function Login() {
  const { subdomain } = Route.useParams();
  const navigate = Route.useNavigate();
  const login = useMutation({
    mutationFn: (password: string) => loginFn({ data: { password } }),
    onSuccess: async ({ ok }) => {
      if (ok) await navigate({ to: '/s/$subdomain', params: { subdomain } });
    },
  });

  return (
    <>
      <SubdomainNav
        left={
          <a
            href={`${PROTOCOL}://${ROOT_DOMAIN}`}
            className={subdomainNavLinkClass}
          >
            create subdomain
          </a>
        }
      />
      <div className='flex flex-1 flex-col items-center justify-center text-center'>
        <h1 className='text-4xl font-semibold tracking-tight'>
          Log in to {subdomain}.{ROOT_DOMAIN}
        </h1>
        <form
          method='post'
          className='mt-6 flex w-full max-w-xs flex-col items-center gap-3'
          onSubmit={(event) => {
            event.preventDefault();
            const password = new FormData(event.currentTarget).get('password');
            login.mutate(String(password ?? ''));
          }}
        >
          {!import.meta.env.DEV && (
            <Input
              type='password'
              name='password'
              aria-label='Demo password'
              placeholder='Demo password'
              autoComplete='current-password'
              required
              className='h-10 bg-card text-card-foreground min-w-3xs text-base'
            />
          )}
          <Button
            type='submit'
            size='lg'
            className='px-4 text-base min-w-3xs'
            disabled={login.isPending}
          >
            {login.isPending ? <Spinner /> : 'Log in'}
          </Button>
        </form>
        {login.data?.ok === false && (
          <p role='alert' className='mt-3 text-sm'>
            Wrong password.
          </p>
        )}
        {login.error && (
          <p role='alert' className='mt-3 text-sm'>
            Something went wrong. Please try again.
          </p>
        )}
      </div>
    </>
  );
}
