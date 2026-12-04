// @ts-check
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

/**
 * shared Vite config for the TanStack Start apps
 * can spread extra plugins or options in with Vite's `mergeConfig` if an app needs them.
 */
export const startAppConfig = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro(),
    tailwindcss(),
    tanstackStart({
      // relative to src/. changed to kebab-case (TanStack's default is routeTree.gen.ts)
      router: { generatedRouteTree: 'route-tree.gen.ts' },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
