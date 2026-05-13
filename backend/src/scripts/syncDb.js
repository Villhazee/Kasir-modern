const sequelize = require('../config/db');
require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
     
    console.log('[db] sync selesai.');
    process.exit(0);
  } catch (err) {
     
    console.error('[db] sync gagal:', err);
    process.exit(1);
  }
})();
