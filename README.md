# Portals

A multi-tenant demo. Clients create their own subdomain, such as `acme.localhost:3100`, and staff manage them all from a separate app. Assistant app not build yet, is present as placeholder.

Built with TanStack Start, Router and Query in a pnpm and Turborepo monorepo, with data in Upstash Redis.

## Apps

| App                                   | What it's for                              | Local address         |
| ------------------------------------- | ------------------------------------------ | --------------------- |
| [Client](apps/client/README.md)       | Create a subdomain and change its settings | http://localhost:3100 |
| [Assistant](apps/assistant/README.md) | Not built yet                              | http://localhost:3200 |
| [Staff](apps/staff/README.md)         | See every subdomain and delete unused ones | http://localhost:3300 |

## Shared packages

| Package             | What's in it                              |
| ------------------- | ----------------------------------------- |
| `packages/core`     | Tenants, sessions and the Redis client    |
| `packages/ui`       | Components and styles                     |
| `packages/*-config` | ESLint, TypeScript, Vite and Vitest setup |

## Run it locally

You need Node.js, pnpm and a free [Upstash Redis](https://upstash.com) database.

1. Install the dependencies:

   ```bash
   pnpm install
   ```

2. In both `apps/client` and `apps/staff`, copy `.env.example` to `.env.local` and fill in your database's REST URL and token.

3. Start all the apps:

   ```bash
   pnpm dev
   ```

## Check your changes

```bash
pnpm typecheck
pnpm lint
pnpm test:run
```
