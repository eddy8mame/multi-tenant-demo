export function PageNotFound({ host }: { host: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
      <a href="/" className="mt-3 text-lg underline underline-offset-4">
        Go to {host}
      </a>
    </div>
  );
}
