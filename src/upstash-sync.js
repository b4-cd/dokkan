import path from 'node:path';
const base = () => (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const headers = () => ({ Authorization: 'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN, 'Content-Type': 'application/json' });
export async function loadFromUpstash(file, fs) {
  try {
    if (!base() || !process.env.UPSTASH_REDIS_REST_TOKEN) return false;
    const r = await fetch(base() + '/get/dokkan-data', { headers: headers() });
    const j = await r.json();
    if (!j.result) return false;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof j.result === 'string' ? j.result : JSON.stringify(j.result));
    return true;
  } catch { return false; }
}
export async function saveToUpstash(file, fs) {
  try {
    if (!base() || !process.env.UPSTASH_REDIS_REST_TOKEN) return;
    if (!fs.existsSync(file)) return;
    const json = fs.readFileSync(file, 'utf8');
    await fetch(base() + '/pipeline', { method: 'POST', headers: headers(), body: JSON.stringify([['SET', 'dokkan-data', json]]) });
  } catch {}
}
