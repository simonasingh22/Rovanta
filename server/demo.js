// Loopback-only demo. No changes to the user's environment files.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const mongoose = require('mongoose');
const host = '127.0.0.1';
const port = Number(process.env.SAMPLE_MONGO_PORT || 27017);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid sample port');
process.env.MONGODB_URI = 'mongodb://' + host + ':' + port + '/rovanta_portfolio_demo';
process.env.CORS_ORIGIN = 'http://' + host + ':5174';
process.env.VITE_API_URL = '/api';
const app = require('./index');

async function launch() {
  const root = path.resolve(__dirname, '../client');
  const { createServer } = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const api = app.listen(3100, host);
  await new Promise((resolve, reject) => {
    api.once('listening', resolve);
    api.once('error', reject);
  });
  const vite = await createServer({
    root, cacheDir: 'node_modules/.vite-portfolio',
    server: { host, port: 5174, strictPort: true, proxy: { '/api': 'http://127.0.0.1:3100' } },
  });
  await vite.listen();
  console.log('Rovanta demo at ' + process.env.CORS_ORIGIN);
  process.once('SIGINT', async () => {
    api.close();
    await vite.close();
    await mongoose.disconnect();
  });
}
launch().catch(error => {
  console.error('Check local MongoDB and ports 3100/5174.', error.code || error.name);
  process.exit(1);
});
