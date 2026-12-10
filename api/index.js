import { createApp } from '../src/app.js';
const app = createApp({ dataDir: '/tmp/dokkan-data' });
export default (req, res) => {
  app.server.emit('request', req, res);
};
