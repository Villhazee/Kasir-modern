const sequelize = require('../config/db');
require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
     
    console.log('[db] reset & sync selesai.');
    process.exit(0);
  } catch (err) {
     
    console.error('[db] reset gagal:', err);
    process.exit(1);
  }
})();
