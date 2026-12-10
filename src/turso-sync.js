import { createClient } from '@libsql/client';
export function turso() {
  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;
  if (!url) return null;
  return createClient({ url, authToken: token });
}
export async function loadFromTurso() {
  const c = turso(); if (!c) return null;
  try {
    await c.execute(`CREATE TABLE IF NOT EXISTS dokkan (id INTEGER PRIMARY KEY, data TEXT)`);
    const r = await c.execute(`SELECT data FROM dokkan WHERE id=1`);
    return r.rows[0]?.data || null;
  } catch { return null; }
}
export async function saveToTurso(json) {
  const c = turso(); if (!c) return;
  try {
    await c.execute(`CREATE TABLE IF NOT EXISTS dokkan (id INTEGER PRIMARY KEY, data TEXT)`);
    await c.execute({ sql: `INSERT INTO dokkan (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data=excluded.data`, args: [json] });
  } catch {}
}
