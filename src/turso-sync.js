const base = () => process.env.TURSO_DATABASE_URL?.replace('libsql://', 'https://');
async function pipeline(statements) {
  const url = base(); if (!url) return null;
  const r = await fetch(url + '/v2/pipeline', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + process.env.TURSO_AUTH_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: statements.map(s => ({ type: 'execute', stmt: s })) })
  });
  return r.json();
}
export async function loadFromTurso() {
  try {
    await pipeline([{ sql: `CREATE TABLE IF NOT EXISTS dokkan (id INTEGER PRIMARY KEY, data TEXT)` }]);
    const j = await pipeline([{ sql: `SELECT data FROM dokkan WHERE id=1`, args: [] }]);
    const row = j?.results?.[0]?.response?.result?.rows?.[0];
    return row?.[0]?.value || null;
  } catch { return null; }
}
export async function saveToTurso(json) {
  try {
    await pipeline([
      { sql: `CREATE TABLE IF NOT EXISTS dokkan (id INTEGER PRIMARY KEY, data TEXT)` },
      { sql: `INSERT INTO dokkan (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data=excluded.data`, args: [{ type: 'text', value: json }] }
    ]);
  } catch {}
}
