import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';

import { themeVars } from '@portals/ui/utils/page-theme';

import { PageNotFound } from '#/components/not-found/PageNotFound';
import { ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantQueries } from '#/operations/tenants';
import { TenantNotFound } from '#/routes/s/$subdomain/-components/TenantNotFound';

export const Route = createFileRoute('/s/$subdomain')({
  loader: ({ params, context }) =>
    context.queryClient.query({
      ...tenantQueries.bySubdomain(params.subdomain),
      staleTime: 'static',
    }),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: ROOT_DOMAIN }] };

    const host = `${loaderData.subdomain}.${ROOT_DOMAIN}`;
    return {
      meta: [
        { title: host },
        { name: 'description', content: `Subdomain page for ${host}` },
      ],
    };
  },
  notFoundComponent: NotFound,
  component: TenantLayout,
});

function NotFound() {
  const { subdomain } = Route.useParams();
  const tenant = useQueryClient().getQueryData(
    tenantQueries.bySubdomain(subdomain).queryKey,
  );

  if (!tenant) return <TenantNotFound subdomain={subdomain} />;

  return <PageNotFound host={`${subdomain}.${ROOT_DOMAIN}`} />;
}

function TenantLayout() {
  const { subdomain } = Route.useParams();
  const {
    data: { theme },
  } = useSuspenseQuery(tenantQueries.bySubdomain(subdomain));

  return (
    <main
      style={themeVars(theme)}
      className='relative flex min-h-screen flex-col bg-linear-to-b from-page-from to-page-to p-4 text-page-foreground'
    >
      <Outlet />
    </main>
  );
}
