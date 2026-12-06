import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

import { Card, CardContent } from '@portals/ui/components/card';

import { ROOT_DOMAIN } from '#/lib/domain';
import { tenantMutations, tenantQueries } from '#/operations/tenants';

import { DashboardHeader } from './-components/DashboardHeader';
import { TenantCard, cardClass } from './-components/TenantCard';

export const Route = createFileRoute('/_protected/')({
  loader: ({ context }) =>
    context.queryClient.query({ ...tenantQueries.list(), staleTime: 'static' }),
  head: () => ({
    meta: [
      { title: `Staff Dashboard | ${ROOT_DOMAIN}` },
      { name: 'description', content: `Manage subdomains for ${ROOT_DOMAIN}` },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: tenants } = useSuspenseQuery(tenantQueries.list());
  const [notice, setNotice] = useState<{
    text: string;
    tone: 'success' | 'error';
  } | null>(null);

  const mutation = useMutation(tenantMutations.delete());

  const deleteTenant = (id: string) => {
    setNotice(null);
    mutation.mutate(id, {
      onSuccess: () =>
        setNotice({ text: 'Domain deleted successfully', tone: 'success' }),
      onError: (error) => {
        console.error('deleteTenant failed', error);
        setNotice({ text: 'Failed to delete domain', tone: 'error' });
      },
    });
  };

  return (
    <div className='min-h-screen bg-linear-to-b from-page-from to-page-to p-4 text-page-foreground md:p-8'>
      <div className='relative space-y-6 p-4 md:p-8'>
        <DashboardHeader />

        {tenants.length === 0 ? (
          <Card className={cardClass}>
            <CardContent className='py-8 text-center'>
              <p className='text-gray-500'>
                No subdomains have been created yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {tenants.map((tenant) => (
              <TenantCard
                key={tenant.id}
                tenant={tenant}
                isDeleting={
                  mutation.isPending && mutation.variables === tenant.id
                }
                onDelete={() => deleteTenant(tenant.id)}
              />
            ))}
          </div>
        )}

        {notice && (
          <div
            role='status'
            className={`fixed right-4 bottom-4 rounded border px-4 py-3 shadow-md ${
              notice.tone === 'success'
                ? 'border-green-400 bg-green-100 text-green-700'
                : 'border-red-400 bg-red-100 text-red-700'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>
    </div>
  );
}
