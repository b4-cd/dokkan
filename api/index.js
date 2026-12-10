import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { loadFromUpstash, saveToUpstash } from '../src/upstash-sync.js';

const DATA_DIR = '/tmp/dokkan-data';
const DATA_FILE = path.join(DATA_DIR, 'data.json');

export default async function handler(req, res) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    try { fs.rmSync(DATA_FILE, { force: true }); } catch {}
    await loadFromUpstash(DATA_FILE, fs);
    const app = createApp({ dataDir: DATA_DIR });
    res.on('finish', () => {
      try { saveToUpstash(DATA_FILE, fs).catch(() => {}); } catch {}
    });
    app.server.emit('request', req, res);
  } catch (err) {
    console.error('[api]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Internal error' });
  }
}
