const app = require('./app');
const env = require('./config/env');
const sequelize = require('./config/db');

async function start() {
  try {
    await sequelize.authenticate();
     
    console.log(`[db] connected (${env.db.dialect})`);
  } catch (err) {
     
    console.error('[db] gagal connect:', err.message);
    process.exit(1);
  }
  app.listen(env.port, () => {
     
    console.log(`[server] running on http://localhost:${env.port}`);
  });
}

start();
