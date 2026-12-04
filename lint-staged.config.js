// @ts-check

/** @type {import('lint-staged').Configuration} */
export default {
  'apps/**/*.{js,jsx,ts,tsx}': ['eslint --fix', 'prettier --write'],
  '!(apps/**)*.{js,jsx,ts,tsx}': 'prettier --write',
  '*.{json,md,yaml,yml,css}': 'prettier --write',
};
