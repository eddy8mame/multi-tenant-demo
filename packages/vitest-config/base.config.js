// @ts-check
import { fileURLToPath } from 'node:url';
import { defineProject } from 'vitest/config';

const setupFile = fileURLToPath(new URL('./setup.ts', import.meta.url));

/**
 * shared Vitest project config for every app and package:
 * jsdom (a simulated browser DOM), global test APIs, and the jest-dom setup file
 */
export default defineProject({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [setupFile],
  },
});
