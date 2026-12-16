# Portfolio

Use `nvm install` to install the Node version in `.nvmrc`, then `nvm use` in new shells. Bun manages dependencies and scripts. The Payload CLI runs under Node.

## Local development

For a new setup, copy `.env.example` to `.env` and set `PAYLOAD_SECRET`. Check that `DATABASE_URL` points to your local database before running migrations or seeding.

```sh
bun install --frozen-lockfile
docker compose up -d db
bun run migrate
bun run seed
bun run dev
```

The seed creates the first admin only when both seed credentials are set. Otherwise, open `/admin` to create one. Run `bun run lint`, `bun run typecheck` and `bun run build` to check the app.

## Static pages and publishing

The production build reads published content from PostgreSQL and generates HTML for `/` and `/links`. Run migrations and seed any initial content before building. The footer uses the configured production hostname so it can be rendered at build time.

Payload invalidates `/` when the profile, published experience or published projects change. Published link changes invalidate only `/links`. The next visit regenerates the affected page. The homepage also refreshes after 24 hours to keep current job durations accurate. Signed-in previews bypass the public cache, and draft saves leave it intact.

Run `bun test` to check the hooks. To verify caching, run `bun run build` and check that both public routes are marked `○`. Start the build with `bun run start` and inspect the `x-nextjs-cache` header before and after publishing in Payload. Development mode renders on demand.

## Upgrading an existing Payload 3 database

All Payload packages are pinned to `4.0.0-beta.15`. Keep schema push disabled. The [Payload 4 migration guide](https://github.com/payloadcms/payload/blob/v4.0.0-beta.15/docs/migration-guide/v4.mdx#database-migrations) describes the required migration order.

1. Rehearse on a database copy. Verify the four existing v3 migrations are applied.
2. Pause traffic and writes, then take a restorable backup **before starting the deployment**. Vercel runs `bun run ci`, which applies migrations before building. Give previews a separate database.
3. Run `bun run migrate` once if deploying manually. It converts profile and session row IDs first, then applies the remaining schema changes.
4. Verify admin login, profile links, published content and draft previews before restoring traffic. Existing sessions may require signing in again.

The row ID conversion is forward-only. To roll back, restore the pre-upgrade backup alongside the v3 application.
