import { createApp } from '../src/app.js';
process.env.DATA_DIR = process.env.DATA_DIR || '/tmp/dokkan-data';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'dokkan-secret-123';
const app = createApp();
export default (req, res) => {
  app.server.emit('request', req, res);
};
