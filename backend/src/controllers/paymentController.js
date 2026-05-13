const { Op } = require('sequelize');
const dayjs = require('dayjs');
const { Payment, PaymentMethod, Transaction, sequelize } = require('../models');
const {
  paymentMethodSchema,
  webhookSchema,
  idParam,
} = require('../validators/schemas');
const paymentService = require('../services/paymentService');
const { HttpError } = require('../middleware/errorHandler');

async function listMethods(req, res) {
  const rows = await PaymentMethod.findAll({ order: [['type', 'ASC'], ['name', 'ASC']] });
  res.json(rows);
}

async function createMethod(req, res) {
  const data = paymentMethodSchema.parse(req.body);
  const row = await PaymentMethod.create(data);
  res.status(201).json(row);
}

async function updateMethod(req, res) {
  const id = idParam.parse(req.params.id);
  const data = paymentMethodSchema.parse(req.body);
  const row = await PaymentMethod.findByPk(id);
  if (!row) throw new HttpError(404, 'Metode pembayaran tidak ditemukan');
  Object.assign(row, data);
  await row.save();
  res.json(row);
}

async function removeMethod(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await PaymentMethod.findByPk(id);
  if (!row) throw new HttpError(404, 'Metode pembayaran tidak ditemukan');
  await row.destroy();
  res.status(204).end();
}

async function listPayments(req, res) {
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.from || req.query.to) {
    where.createdAt = {};
    if (req.query.from) where.createdAt[Op.gte] = dayjs(req.query.from).startOf('day').toDate();
    if (req.query.to) where.createdAt[Op.lte] = dayjs(req.query.to).endOf('day').toDate();
  }
  const rows = await Payment.findAll({
    where,
    include: [
      { model: PaymentMethod, as: 'method' },
      { model: Transaction, as: 'transaction' },
    ],
    order: [['createdAt', 'DESC']],
    limit: Math.min(Number(req.query.limit) || 200, 1000),
  });
  res.json(rows);
}

async function detail(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await Payment.findByPk(id, {
    include: [
      { model: PaymentMethod, as: 'method' },
      { model: Transaction, as: 'transaction' },
    ],
  });
  if (!row) throw new HttpError(404, 'Payment tidak ditemukan');
  res.json(row);
}

/**
 * Webhook callback dari payment gateway.
 * Body: { referenceId, status, rawResponse? }
 * Header (opsional): x-webhook-secret untuk validasi sederhana.
 */
async function webhook(req, res) {
  const data = webhookSchema.parse(req.body);
  const payment = await Payment.findOne({ where: { referenceId: data.referenceId } });
  if (!payment) throw new HttpError(404, 'Reference tidak ditemukan');
  if (data.status === 'failed') {
    payment.status = 'failed';
    payment.rawResponse = JSON.stringify(data.rawResponse || {});
    await payment.save();
    return res.json({ ok: true, payment });
  }
  await sequelize.transaction(async (t) => {
    payment.rawResponse = JSON.stringify(data.rawResponse || {});
    await payment.save({ transaction: t });
    await paymentService.markPaymentPaid({ paymentId: payment.id, dbTransaction: t });
  });
  res.json({ ok: true });
}

async function confirmPayment(req, res) {
  const id = idParam.parse(req.params.id);
  const payment = await Payment.findByPk(id);
  if (!payment) throw new HttpError(404, 'Payment tidak ditemukan');
  await sequelize.transaction(async (t) => {
    await paymentService.markPaymentPaid({ paymentId: payment.id, dbTransaction: t });
  });
  const fresh = await Payment.findByPk(id, {
    include: [{ model: Transaction, as: 'transaction' }, { model: PaymentMethod, as: 'method' }],
  });
  res.json(fresh);
}

module.exports = {
  listMethods,
  createMethod,
  updateMethod,
  removeMethod,
  listPayments,
  detail,
  webhook,
  confirmPayment,
};
