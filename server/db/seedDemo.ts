/**
 * Seeds one demo firm for showing the product: a partner login, the firm, and the ten
 * sample clients from the public demo (src/fixtures/samplePractice.ts), each at a
 * different stage of the season. Idempotent: does nothing if the account exists.
 *
 *   DEMO_ACCOUNT_EMAIL=… DEMO_ACCOUNT_PASSWORD=… npm run db:seed-demo
 *   npm run vercel-build      # runs it after migrations when both variables are set
 *
 * The demo password is meant to be shared with the people you demo to. Anyone with it
 * can change the demo firm's data; nothing else is reachable from it.
 */
import { betterAuth } from 'better-auth';
import pg from 'pg';
import { authOptions } from '../auth.js';
import { buildPracticeCase, PRACTICE_PERSONAS } from '../../src/fixtures/samplePractice.js';
import { migrationUrl, poolConfig } from './pool.js';
import { Repo } from './repo.js';

const { Pool } = pg;
type Pool = pg.Pool;

export interface DemoSeed { email: string; password: string; name?: string; firmName?: string }
export type SeedResult = { created: false; reason: string } | { created: true; firmId: string; clients: number };

export async function seedDemoFirm(pool: Pool, seed: DemoSeed): Promise<SeedResult> {
  const email = seed.email.trim().toLowerCase();
  const { rows } = await pool.query(`select id from "user" where lower(email) = $1`, [email]);
  if (rows[0]) return { created: false, reason: 'demo account already exists' };

  // authOptions is typed as plain BetterAuthOptions, so plugin endpoints aren't in the
  // inferred API type; these are the two server-side calls the seed makes.
  const auth = betterAuth(authOptions(pool)) as unknown as {
    api: {
      signUpEmail(a: { body: { email: string; password: string; name: string } }): Promise<{ user: { id: string } }>;
      createOrganization(a: { body: { name: string; slug: string; userId: string } }): Promise<{ id: string } | null>;
    };
  };
  const signUp = await auth.api.signUpEmail({ body: { email, password: seed.password, name: seed.name ?? 'Demo Partner' } });
  const userId = signUp.user.id;
  const firmName = seed.firmName ?? 'Mehta & Rao Associates (demo)';
  const org = await auth.api.createOrganization({
    body: { name: firmName, slug: `demo-${userId.slice(0, 8).toLowerCase()}`, userId },
  });
  if (!org) throw new Error('Could not create the demo firm');

  const repo = new Repo(pool);
  for (const p of PRACTICE_PERSONAS) {
    const { caseId } = await repo.createClient(org.id, userId, { name: p.name, pan: p.pan, fy: '2024-25', profile: p.profile }, buildPracticeCase(p));
    if (p.final) await repo.setStatus(org.id, caseId, userId, 'partner', 'final');
  }
  return { created: true, firmId: org.id, clients: PRACTICE_PERSONAS.length };
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isMain) {
  try { process.loadEnvFile('.env.local'); } catch { /* optional */ }
  const url = migrationUrl();
  const email = process.env.DEMO_ACCOUNT_EMAIL;
  const password = process.env.DEMO_ACCOUNT_PASSWORD;
  const skip = (why: string) => { console.log(`Demo firm not seeded: ${why}.`); process.exit(0); };
  if (!url) skip('no database configured');
  if (!email || !password) skip('DEMO_ACCOUNT_EMAIL and DEMO_ACCOUNT_PASSWORD are not both set');
  if (process.env.VERCEL_ENV === 'production' && (process.env.BETTER_AUTH_SECRET ?? '').length < 32) {
    skip('BETTER_AUTH_SECRET (32+ characters) must be set first');
  }
  const pool = new Pool(poolConfig(url!));
  seedDemoFirm(pool, { email: email!, password: password!, firmName: process.env.DEMO_FIRM_NAME })
    .then((r) => console.log(r.created ? `Demo firm seeded: ${r.clients} clients for ${email}.` : `Demo firm not seeded: ${r.reason}.`))
    .catch((e) => { console.error('Demo seed failed:', e instanceof Error ? e.message : e); process.exitCode = 1; })
    .finally(() => pool.end());
}
