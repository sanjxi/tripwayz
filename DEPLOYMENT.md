# TripWayz deployment guide

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project (PostgreSQL)
- (Optional) OpenAI API key for the travel assistant chat
- (Optional) [Resend](https://resend.com) API key for transactional email
- (Optional) [Upstash](https://upstash.com) Redis for rate limiting

## Environment

1. Copy [.env.example](.env.example) to `.env.local` for local development or configure variables in the Vercel project dashboard.
2. Set **`DATABASE_URL`** to the Supabase **pooled** Postgres URI (transaction pooler, usually port **6543**) and **`DIRECT_URL`** to the **direct** URI (port **5432**). Prisma uses `directUrl` for migrations. Copy both from **Project Settings → Database** (Session vs Transaction / Direct). This is **not** the Supabase publishable API key.
3. Set **`NEXT_PUBLIC_SUPABASE_URL`** and **`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`** (or **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**) from **Project Settings** → **API** — used by Supabase client helpers for browser-facing keys.
4. Set **`SUPABASE_SERVICE_ROLE_KEY`** (secret **service_role** key) for **server-side Storage uploads** (trip cover images). Never expose this in `NEXT_PUBLIC_*`.
5. Set `AUTH_SECRET` and `NEXTAUTH_URL` (production URL on Vercel, e.g. `https://your-app.vercel.app`).

## Database

Prisma’s CLI does **not** load `.env.local` by default (only `.env`). This project’s npm scripts load **`.env.local`** via `dotenv-cli`, so use:

```bash
npm run db:migrate
npm run db:seed
```

Or set `DATABASE_URL` in a root `.env` file, then `npx prisma migrate deploy` works as usual.

Fill **`DATABASE_URL`** in `.env.local` with your Supabase Postgres URI before running the commands above.

The seed creates the default admin (`admin@tripwayz.com` / `TripWayz@123` unless overridden by `ADMIN_BOOTSTRAP_*`), a demo user, **20 curated package trips** for the dashboard, and demo analytics rows.

Use **Admin → Packages** to add or edit trip templates (title, slug, copy, **cover image URL**, or the built-in random placeholder from picsum.photos).

## Supabase storage (cover images)

1. In Supabase Storage, create a public bucket named `trip-covers`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in server env (publishable key alone is not used for server uploads unless you change Storage policies).

## Vercel

1. Import the Git repository into Vercel.
2. Set all environment variables from `.env.example`.
3. Build command: `npm run build` (default). The `postinstall` script runs `prisma generate`.
4. Run migrations against production DB from CI or locally with `DATABASE_URL` pointing at production:

   ```bash
   npx prisma migrate deploy
   ```

## Security notes

- Rotate default admin credentials before production launch.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and `AUTH_SECRET` server-only (never `NEXT_PUBLIC_*`).
