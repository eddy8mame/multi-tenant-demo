import base from '@portals/vitest-config';
import viteReact from '@vitejs/plugin-react';
import { defineProject, mergeConfig } from 'vitest/config';

export default mergeConfig(
  base,
  defineProject({
    plugins: [viteReact()],
    resolve: { tsconfigPaths: true },
  }),
);
