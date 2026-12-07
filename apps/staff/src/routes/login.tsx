import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { Button } from '@portals/ui/components/button';
import { Input } from '@portals/ui/components/input';
import { Spinner } from '@portals/ui/components/spinner';

import { loginFn } from './-operations';

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Staff Login' }] }),
  component: Login,
});

function Login() {
  const navigate = Route.useNavigate();
  const login = useMutation({
    mutationFn: (password: string) => loginFn({ data: { password } }),
    onSuccess: async ({ ok }) => {
      if (ok) await navigate({ to: '/' });
    },
  });

  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-page-from to-page-to p-4 text-center text-page-foreground'>
      <h1 className='text-4xl font-semibold'>Staff Login</h1>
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
        <p role='alert' className='mt-3 text-sm text-red-700'>
          Wrong password.
        </p>
      )}
      {login.error && (
        <p role='alert' className='mt-3 text-sm text-red-700'>
          Something went wrong. Please try again.
        </p>
      )}
    </main>
  );
}
