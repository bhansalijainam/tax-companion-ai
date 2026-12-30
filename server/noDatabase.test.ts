// @vitest-environment node
/**
 * A demo-only deployment (no database configured) must answer every workspace route
 * with a clear status, never a 500. Production ran like this after v0.5.0 and
 * /api/upload/:token returned 500.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { routeWorkspace } from './workspace.js';

const DB_VARS = ['DATABASE_URL', 'DATABASE_URL_POOLED', 'POSTGRES_URL', 'POSTGRES_URL_NON_POOLING'];
const saved: Record<string, string | undefined> = {};
const BASE = 'http://localhost:8080';
const TOKEN = 'A'.repeat(43);

const call = async (path: string, init: RequestInit = {}) => {
  const res = (await routeWorkspace(new Request(BASE + path, init)))!;
  return { status: res.status, body: await res.json() };
};

describe('workspace routes with no database configured', () => {
  beforeAll(() => { for (const k of DB_VARS) { saved[k] = process.env[k]; delete process.env[k]; } });
  afterAll(() => { for (const k of DB_VARS) if (saved[k] !== undefined) process.env[k] = saved[k]; });

  it('answers a well-formed upload link with 503 and a plain message', async () => {
    const r = await call(`/api/upload/${TOKEN}`);
    expect(r.status).toBe(503);
    expect(r.body.error).toMatch(/aren’t switched on/);
    expect((await call(`/api/upload/${TOKEN}`, { method: 'POST', body: 'x' })).status).toBe(503);
  });

  it('answers a malformed upload link with 410, before anything else', async () => {
    expect((await call('/api/upload/not-a-real-token')).status).toBe(410);
    expect((await call('/api/upload/not-a-real-token', { method: 'POST', body: 'x' })).status).toBe(410);
  });

  it('still refuses other methods on upload links', async () => {
    expect((await call(`/api/upload/${TOKEN}`, { method: 'DELETE' })).status).toBe(405);
  });

  it('answers member and sign-in routes with 503, not 500', async () => {
    for (const path of ['/api/me', '/api/clients', '/api/cases/00000000-0000-0000-0000-000000000000', '/api/auth/get-session']) {
      const r = await call(path);
      expect(r.status, path).toBe(503);
      expect(r.body.code, path).toBe('workspace_off');
    }
  });
});
