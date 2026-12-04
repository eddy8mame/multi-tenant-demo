import { createFileRoute } from '@tanstack/react-router';

import { requireSessionFn } from './-operations';

export const Route = createFileRoute('/_protected')({
  beforeLoad: () => requireSessionFn(),
});
