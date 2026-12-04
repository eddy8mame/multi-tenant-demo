import { createFileRoute, Outlet } from '@tanstack/react-router';

import { IdleTimer } from './-components/IdleTimer';
import { requireSessionFn } from './-operations';

export const Route = createFileRoute('/s/$subdomain/_protected')({
  beforeLoad: () => requireSessionFn(),
  component: ProtectedLayout,
});

function ProtectedLayout() {
  return (
    <>
      <Outlet />
      <IdleTimer />
    </>
  );
}
