const fs = require('node:fs');
const path = require('node:path');
const { createApp } = require('../src/app');
const { loadFromUpstash, saveToUpstash } = require('../src/upstash-sync');

const DATA_DIR = '/tmp/dokkan-data';
const DATA_FILE = path.join(DATA_DIR, 'data.json');

module.exports = async (req, res) => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    try { fs.rmSync(DATA_FILE, { force: true }); } catch {}
    await loadFromUpstash(DATA_FILE);
    const app = createApp({ dataDir: DATA_DIR });
    res.on('finish', () => {
      try {
        if (fs.existsSync(DATA_FILE)) {
          saveToUpstash(DATA_FILE).catch(() => {});
        }
      } catch {}
    });
    app.server.emit('request', req, res);
  } catch (err) {
    console.error('[api]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Internal error' });
  }
};
