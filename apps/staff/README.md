# Staff app

Where staff see every client subdomain and delete the ones that are no longer needed. Clients create their subdomains in the [client app](../client/README.md).

Built with TanStack Start, Router and Query, with data in Upstash Redis.

## Run it locally

You need Node.js, pnpm and the same [Upstash Redis](https://upstash.com) database as the client app.

1. From the repo root, install the dependencies:

   ```bash
   pnpm install
   ```

2. Copy `apps/staff/.env.example` to `apps/staff/.env.local` and fill in your database's REST URL and token.

3. Start both apps. "Visit subdomain" links open the client app, so it needs to be running too:

   ```bash
   pnpm dev:client
   ```

   ```bash
   pnpm dev:staff
   ```

4. Open http://localhost:3300 and click "Log in".

## Logging in

There are no staff accounts. Locally, "Log in" needs no password. Deployed, it asks for the demo password. You're logged out after 1 hour.

Staff and client logins are separate, so a client can't use theirs to open the staff app.

## Deploy to Vercel

Create a Vercel project from this repo with `apps/staff` as the root directory, then set:

| Variable            | Value                                                              |
| ------------------- | ------------------------------------------------------------------ |
| `KV_REST_API_URL`   | Upstash REST URL, same database as the client app                  |
| `KV_REST_API_TOKEN` | Upstash REST token                                                 |
| `DEMO_PASSWORD`     | A long random password. Without it, nobody can log in              |
| `VITE_ROOT_DOMAIN`  | The **client** app's domain without `https://`, used for its links |

Redeploy after changing `VITE_ROOT_DOMAIN`, because it's read at build time.
