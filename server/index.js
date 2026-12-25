const path = require('path');
const app = require('./app');
const { connectDB } = require('./config/db');

if (require.main === module) {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
  const port = process.env.PORT || 3000;
  connectDB().then(() => {
    app.listen(port, () => console.log('Rovanta listening on', port));
  });
}

module.exports = app;
