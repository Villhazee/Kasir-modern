const { Op } = require('sequelize');
const dayjs = require('dayjs');
const {
  Transaction,
  TransactionDetail,
  Payment,
  PaymentMethod,
  User,
  Menu,
} = require('../models');
const { createTransactionSchema, idParam } = require('../validators/schemas');
const transactionService = require('../services/transactionService');
const paymentService = require('../services/paymentService');
const { HttpError } = require('../middleware/errorHandler');

async function create(req, res) {
  const data = createTransactionSchema.parse(req.body);
  const { transaction, payment } = await transactionService.createTransaction({
    ...data,
    userId: req.user.id,
  });
  const full = await Transaction.findByPk(transaction.id, {
    include: [
      { model: TransactionDetail, as: 'items' },
      {
        model: Payment,
        as: 'payments',
        include: [{ model: PaymentMethod, as: 'method' }],
      },
      { model: User, as: 'cashier', attributes: ['id', 'username', 'name'] },
    ],
  });
  res.status(201).json({ transaction: full, paymentId: payment.id });
}

async function list(req, res) {
  const where = {};
  if (req.query.status) where.paymentStatus = req.query.status;
  if (req.query.from || req.query.to) {
    where.createdAt = {};
    if (req.query.from) where.createdAt[Op.gte] = dayjs(req.query.from).startOf('day').toDate();
    if (req.query.to) where.createdAt[Op.lte] = dayjs(req.query.to).endOf('day').toDate();
  }
  const rows = await Transaction.findAll({
    where,
    include: [
      { model: User, as: 'cashier', attributes: ['id', 'username', 'name'] },
      {
        model: Payment,
        as: 'payments',
        include: [{ model: PaymentMethod, as: 'method' }],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: Math.min(Number(req.query.limit) || 100, 500),
  });
  res.json(rows);
}

async function detail(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await Transaction.findByPk(id, {
    include: [
      {
        model: TransactionDetail,
        as: 'items',
        include: [{ model: Menu, as: 'menu' }],
      },
      {
        model: Payment,
        as: 'payments',
        include: [{ model: PaymentMethod, as: 'method' }],
      },
      { model: User, as: 'cashier', attributes: ['id', 'username', 'name'] },
    ],
  });
  if (!row) throw new HttpError(404, 'Transaksi tidak ditemukan');
  res.json(row);
}

async function markPaid(req, res) {
  const id = idParam.parse(req.params.id);
  const trx = await Transaction.findByPk(id, {
    include: [{ model: Payment, as: 'payments' }],
  });
  if (!trx) throw new HttpError(404, 'Transaksi tidak ditemukan');
  const pending = trx.payments.find((p) => p.status === 'pending');
  if (!pending) throw new HttpError(400, 'Tidak ada pembayaran pending');
  const updated = await paymentService.markPaymentPaid({ paymentId: pending.id });
  res.json({ payment: updated });
}

module.exports = { create, list, detail, markPaid };
