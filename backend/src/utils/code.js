const dayjs = require('dayjs');

function generateTransactionCode() {
  const ts = dayjs().format('YYYYMMDDHHmmss');
  const rand = Math.floor(Math.random() * 900 + 100);
  return `TRX-${ts}-${rand}`;
}

function generatePaymentReference(prefix = 'PAY') {
  const ts = dayjs().format('YYYYMMDDHHmmss');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `${prefix}-${ts}-${rand}`;
}

module.exports = { generateTransactionCode, generatePaymentReference };
