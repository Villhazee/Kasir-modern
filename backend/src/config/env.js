const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'kasir_modern',
    dialect: process.env.DB_DIALECT || 'mysql',
    storage: process.env.DB_STORAGE || './data/kasir_modern.sqlite',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 4000}`,
  },
  payment: {
    provider: process.env.PAYMENT_PROVIDER || 'mock',
    serverKey: process.env.PAYMENT_SERVER_KEY || '',
    clientKey: process.env.PAYMENT_CLIENT_KEY || '',
    webhookSecret: process.env.PAYMENT_WEBHOOK_SECRET || 'local-dev-secret',
    qrisMerchantName: process.env.QRIS_MERCHANT_NAME || 'Kasir Modern',
    qrisMerchantCity: process.env.QRIS_MERCHANT_CITY || 'Jakarta',
  },
};

module.exports = env;
