# Deploying with sign-in and a demo login

The site runs without any of this: the home page, `/practice` and `/walkthrough` need no database. Sign-in (`/app`) and client upload links need the four steps below.

## 1. Database (Supabase)

Connect the Supabase project to the Vercel project: in Supabase, open the project, then **Project Settings → Integrations → Vercel**, and choose the Vercel project. This adds `POSTGRES_URL` (pooled, used by the app) and `POSTGRES_URL_NON_POOLING` (direct, used for migrations) to Vercel.

TLS to Supabase is verified with Supabase's root certificate, which ships with the app (`server/db/supabaseCa.ts`). Nothing else to set.

Neon instead: install Neon from the Vercel Marketplace; it sets `DATABASE_URL`. The app reads either.

## 2. Sign-in secret

Set `BETTER_AUTH_SECRET` (Production) to 32+ random characters, for example the output of:

```bash
openssl rand -base64 36
```

Keep it secret: it signs every session. Changing it signs everyone out.

Also set `BETTER_AUTH_URL` (Production) to the site's address, e.g. `https://tax-companion-ai.vercel.app`.

## 3. Demo login (optional)

Set `DEMO_ACCOUNT_EMAIL` and `DEMO_ACCOUNT_PASSWORD` (10+ characters). Optionally `DEMO_FIRM_NAME`. On the next deploy the build creates that partner, a firm and the ten sample clients, once. Share the email and password with the people you demo to; anyone with them can change the demo firm's data, and nothing else.

## 4. Redeploy and check

Redeploy production. The build log should show, in order:

- `Migrated. Auth tables created this run: …`
- `Demo firm seeded: 10 clients for …` (first deploy) or `Demo firm not seeded: demo account already exists.`

Then:

- `GET /api/health` returns `"workspace": true`.
- Signing in with the demo login opens the client list with ten clients.

If the build stops at the migration with a certificate error, the database host is not a Supabase host the bundled certificate covers: set `DATABASE_SSL_CA` to the provider's CA certificate (PEM).
