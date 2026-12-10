import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { loadFromUpstash, saveToUpstash } from '../src/upstash-sync.js';
const dataDir = '/tmp/dokkan-data';
const dataFile = path.join(dataDir, 'makhzan.json');
export default async function handler(req, res) {
  try { fs.rmSync(dataFile, { force: true }); } catch {}
  await loadFromUpstash(dataFile, fs);
  const app = createApp({ dataDir, publicDir: path.join(process.cwd(), 'public'), viewsDir: path.join(process.cwd(), 'views') });
  res.on('finish', async () => {
    try {
      await new Promise(r => setTimeout(r, 350));
      await saveToUpstash(dataFile, fs);
    } catch {}
  });
  return app(req, res);
}
