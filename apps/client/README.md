# Client app

Where clients create and manage their own subdomain. Each subdomain is a separate tenant with its own icon and colors, such as `acme.localhost:3100`.

Built with TanStack Start, Router and Query, with data in Upstash Redis.

## Run it locally

You need Node.js, pnpm and a free [Upstash Redis](https://upstash.com) database.

1. From the repo root, install the dependencies:

   ```bash
   pnpm install
   ```

2. Copy `apps/client/.env.example` to `apps/client/.env.local` and fill in your database's REST URL and token.

3. Start the app:

   ```bash
   pnpm dev:client
   ```

4. Open http://localhost:3100 and create a subdomain. You're logged in to it as its owner.

## Logging in

There are no user accounts. Creating a subdomain logs you in. You're logged out after 3 minutes without activity, or after 1 hour in total. To get back in:

- **Locally:** click "Log in". No password needed.
- **Deployed:** enter the demo password.

## Deploy to Vercel

Create a Vercel project from this repo with `apps/client` as the root directory, then set:

| Variable            | Value                                                        |
| ------------------- | ------------------------------------------------------------ |
| `KV_REST_API_URL`   | Upstash REST URL                                             |
| `KV_REST_API_TOKEN` | Upstash REST token                                           |
| `DEMO_PASSWORD`     | A long random password. Without it, nobody can log back in   |
| `VITE_ROOT_DOMAIN`  | The app's domain without `https://`, like `demo.example.com` |

Add both the domain and its wildcard (`demo.example.com` and `*.demo.example.com`) to the project. Redeploy after changing `VITE_ROOT_DOMAIN`, because it's read at build time.
