import base from '@portals/vitest-config';
import { defineProject, mergeConfig } from 'vitest/config';

export default mergeConfig(
  base,
  defineProject({
    test: {
      name: 'core',
      // core is server/domain logic with no DOM, so skip jsdom.
      environment: 'node',
    },
  }),
);
