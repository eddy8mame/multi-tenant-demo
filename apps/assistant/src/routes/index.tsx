import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-page-from to-page-to p-4 text-center text-page-foreground'>
      <h1 className='text-3xl font-semibold'>Assistant App</h1>
      <p className='mt-3 text-lg text-page-foreground/70'>Coming soon</p>
    </main>
  );
}
