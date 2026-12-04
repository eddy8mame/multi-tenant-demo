// @ts-check
import eslintReact from '@eslint-react/eslint-plugin';
import pluginQuery from '@tanstack/eslint-plugin-query';
import pluginRouter from '@tanstack/eslint-plugin-router';
import checkFile from 'eslint-plugin-check-file';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';

import base from './base.js';

/**
 * Base rules plus React, accessibility, TanStack Query/Router and
 * file-naming rules, for the apps
 */
/** @type {import('eslint').Linter.Config[]} */
export default [
  ...base,
  reactHooks.configs.flat.recommended,

  // type-checked variant: the base config already enables typed linting
  eslintReact.configs['recommended-type-checked'],
  // hook rules come from eslint-plugin-react-hooks above; avoid duplicates
  eslintReact.configs['disable-conflict-eslint-plugin-react-hooks'],

  jsxA11y.flatConfigs.recommended,

  ...[pluginQuery.configs['flat/recommended']].flat(),
  ...[pluginRouter.configs['flat/recommended']].flat(),

  // component files are PascalCase (SubdomainForm.tsx). Routes are left
  // alone: file-based routing needs lowercase names like `__root.tsx`
  {
    files: ['src/components/**/*.tsx'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { 'src/components/**/*.tsx': 'PASCAL_CASE' },
      ],
    },
  },
];
