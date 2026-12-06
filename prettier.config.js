// @ts-check

/** @type {import('prettier').Config} */
const config = {
  semi: true,
  singleQuote: true,
  jsxSingleQuote: true,
  trailingComma: 'all',
  plugins: [
    'prettier-plugin-tailwindcss',
    '@trivago/prettier-plugin-sort-imports',
  ],
  importOrder: [
    '<THIRD_PARTY_MODULES>',
    '^@portals/(.*)$',
    '^#/(.*)$',
    '^[./]',
  ],
  importOrderSeparation: true,
  tailwindStylesheet: './packages/ui/src/styles/index.css',
};

export default config;
