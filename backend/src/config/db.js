const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
const env = require('./env');

let sequelize;

if (env.db.dialect === 'sqlite') {
  const storagePath = path.isAbsolute(env.db.storage)
    ? env.db.storage
    : path.resolve(__dirname, '../../', env.db.storage);
  fs.mkdirSync(path.dirname(storagePath), { recursive: true });
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
  });
} else {
  sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
    host: env.db.host,
    port: env.db.port,
    dialect: env.db.dialect,
    logging: false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: { underscored: false, freezeTableName: false },
  });
}

module.exports = sequelize;
