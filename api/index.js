import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { loadFromTurso, saveToTurso } from '../src/turso-sync.js';
const dir = '/tmp/dokkan-data';
const file = path.join(dir, 'makhzan.json');
let app = null;
export default async (req, res) => {
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(file)) {
    const data = await loadFromTurso();
    if (data) fs.writeFileSync(file, data);
  }
  if (!app) app = createApp({ dataDir: dir });
  await new Promise((resolve) => {
    const origEnd = res.end.bind(res);
    res.end = (...a) => { origEnd(...a); resolve(); };
    app.server.emit('request', req, res);
  });
  try { if (fs.existsSync(file)) await saveToTurso(fs.readFileSync(file, 'utf8')); } catch {}
};
