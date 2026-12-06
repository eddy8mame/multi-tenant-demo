import viteReact from '@vitejs/plugin-react';
import { defineProject, mergeConfig } from 'vitest/config';

import base from '@portals/vitest-config';

export default mergeConfig(
  base,
  defineProject({
    plugins: [viteReact()],
    resolve: { tsconfigPaths: true },
  }),
);
