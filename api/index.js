const { createApp } = require('../src/app.js');
const app = createApp();
module.exports = (req, res) => {
  app.server.emit('request', req, res);
};
