const QRCode = require('qrcode');
const env = require('../config/env');
const { Payment, PaymentMethod, Transaction, Cashflow } = require('../models');
const { generatePaymentReference } = require('../utils/code');
const { HttpError } = require('../middleware/errorHandler');

/**
 * Hasilkan QR Code (data URL) untuk transaksi.
 * NB: di produksi, payload QRIS dihasilkan oleh PSP (Midtrans/Xendit/Duitku).
 * Di sini kita simulasikan dengan URL referensi yang bisa di-scan untuk testing.
 */
async function generateQrisPayload(transaction, payment) {
  const reference = payment.referenceId || generatePaymentReference('QRIS');
  const merchant = env.payment.qrisMerchantName;
  const city = env.payment.qrisMerchantCity;
  const data = [
    `KASIR-MODERN`,
    `merchant=${merchant}`,
    `city=${city}`,
    `txn=${transaction.code}`,
    `amount=${Number(transaction.total).toFixed(2)}`,
    `ref=${reference}`,
  ].join('|');
  const image = await QRCode.toDataURL(data, { errorCorrectionLevel: 'M', margin: 2, width: 320 });
  return { payload: data, image, reference };
}

async function findPaymentMethodByCode(code) {
  const m = await PaymentMethod.findOne({ where: { code } });
  if (!m) throw new HttpError(400, `Metode pembayaran '${code}' tidak ditemukan`);
  if (!m.active) throw new HttpError(400, `Metode pembayaran '${code}' tidak aktif`);
  return m;
}

/**
 * Buat record pembayaran untuk transaksi.
 * - Cash: langsung paid bila amount >= total.
 * - E-wallet/QRIS/Card: pending sampai webhook konfirmasi.
 */
async function createPayment({ transaction, methodCode, amount, dbTransaction }) {
  const method = await findPaymentMethodByCode(methodCode);
  let status = 'pending';
  let paidAt = null;

  if (method.type === 'cash') {
    status = 'paid';
    paidAt = new Date();
  }

  const referenceId = generatePaymentReference(method.type.toUpperCase());

  const payment = await Payment.create(
    {
      transactionId: transaction.id,
      paymentMethodId: method.id,
      methodCode: method.code,
      amount,
      status,
      referenceId,
      paidAt,
    },
    { transaction: dbTransaction },
  );

  if (method.type === 'qris') {
    const { payload, image } = await generateQrisPayload(transaction, payment);
    payment.qrisPayload = payload;
    payment.qrisImage = image;
    await payment.save({ transaction: dbTransaction });
  }

  return { payment, method };
}

/**
 * Tandai pembayaran sebagai sukses (manual atau webhook).
 * Mengupdate status transaksi & mencatat cashflow.
 */
async function markPaymentPaid({ paymentId, dbTransaction }) {
  const payment = await Payment.findByPk(paymentId, {
    include: [{ model: Transaction, as: 'transaction' }],
    transaction: dbTransaction,
    lock: dbTransaction?.LOCK?.UPDATE,
  });
  if (!payment) throw new HttpError(404, 'Payment tidak ditemukan');
  if (payment.status === 'paid') return payment;

  payment.status = 'paid';
  payment.paidAt = new Date();
  await payment.save({ transaction: dbTransaction });

  const trx = payment.transaction;
  trx.paymentStatus = 'paid';
  trx.status = 'paid';
  trx.paidAt = new Date();
  await trx.save({ transaction: dbTransaction });

  // Catat ke cashflow (in)
  const existing = await Cashflow.findOne({
    where: { transactionId: trx.id, source: 'transaction' },
    transaction: dbTransaction,
  });
  if (!existing) {
    await Cashflow.create(
      {
        type: 'in',
        source: 'transaction',
        amount: Number(trx.total),
        description: `Pemasukan transaksi ${trx.code}`,
        occurredAt: new Date(),
        transactionId: trx.id,
      },
      { transaction: dbTransaction },
    );
  }
  return payment;
}

module.exports = {
  generateQrisPayload,
  findPaymentMethodByCode,
  createPayment,
  markPaymentPaid,
};
