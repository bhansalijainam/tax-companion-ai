// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { migrateAll } from './migrate.js';
import { seedDemoFirm } from './seedDemo.js';
import { Repo } from './repo.js';
import { routeWorkspace } from '../workspace.js';

const { Pool } = pg;
const url = process.env.TEST_DATABASE_URL;
const d = url ? describe : describe.skip;
const BASE = 'http://localhost:8080';

d('demo firm seed (Postgres)', () => {
  let pool: pg.Pool;
  const email = `demo-${Date.now()}@example.test`;
  const password = 'demo-password-123';
  let firmId = '';

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = 'test-secret-that-is-long-enough-1234567890';
    process.env.BETTER_AUTH_URL = BASE;
    process.env.AUTH_RATE_LIMIT = 'off';
    pool = new Pool({ connectionString: url });
    await migrateAll(pool);
  });
  afterAll(async () => {
    if (firmId) await pool.query('delete from clients where firm_id = $1', [firmId]);
    await pool.end();
  });

  it('creates the partner, the firm and the ten sample clients at their stages', async () => {
    const r = await seedDemoFirm(pool, { email, password });
    expect(r).toMatchObject({ created: true, clients: 10 });
    if (!r.created) return;
    firmId = r.firmId;
    const clients = await new Repo(pool).listClients(firmId);
    expect(clients).toHaveLength(10);
    const stages = Object.fromEntries(clients.map((c) => [c.name, c.summary?.stage]));
    expect(stages['Priya Desai']).toBe('filed');
    expect(stages['Rohan Joshi']).toBe('not-started');
    expect(stages['Ananya Iyer']).toBe('ready');
  });

  it('is idempotent', async () => {
    expect(await seedDemoFirm(pool, { email, password })).toEqual({ created: false, reason: 'demo account already exists' });
    expect(await new Repo(pool).listClients(firmId)).toHaveLength(10);
  });

  it('the demo login signs in straight into the demo firm', async () => {
    const res = (await routeWorkspace(new Request(`${BASE}/api/auth/sign-in/email`, {
      method: 'POST', headers: { 'content-type': 'application/json', origin: BASE }, body: JSON.stringify({ email, password }),
    }), pool))!;
    expect(res.status).toBe(200);
    const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    const me = (await routeWorkspace(new Request(`${BASE}/api/me`, { headers: { cookie } }), pool))!;
    expect(me.status).toBe(200);
    expect((await me.json()).member).toMatchObject({ firmId, role: 'partner' });
  });
});
