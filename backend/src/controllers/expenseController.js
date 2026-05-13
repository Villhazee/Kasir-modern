const { Op } = require('sequelize');
const dayjs = require('dayjs');
const { Expense, ExpenseCategory, Cashflow, sequelize } = require('../models');
const {
  expenseSchema,
  expenseCategorySchema,
  idParam,
} = require('../validators/schemas');
const { HttpError } = require('../middleware/errorHandler');

async function listCategories(req, res) {
  const rows = await ExpenseCategory.findAll({ order: [['name', 'ASC']] });
  res.json(rows);
}

async function createCategory(req, res) {
  const data = expenseCategorySchema.parse(req.body);
  const row = await ExpenseCategory.create(data);
  res.status(201).json(row);
}

async function updateCategory(req, res) {
  const id = idParam.parse(req.params.id);
  const data = expenseCategorySchema.parse(req.body);
  const row = await ExpenseCategory.findByPk(id);
  if (!row) throw new HttpError(404, 'Kategori tidak ditemukan');
  Object.assign(row, data);
  await row.save();
  res.json(row);
}

async function removeCategory(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await ExpenseCategory.findByPk(id);
  if (!row) throw new HttpError(404, 'Kategori tidak ditemukan');
  await row.destroy();
  res.status(204).end();
}

async function list(req, res) {
  const where = {};
  if (req.query.from || req.query.to) {
    where.occurredAt = {};
    if (req.query.from) where.occurredAt[Op.gte] = req.query.from;
    if (req.query.to) where.occurredAt[Op.lte] = req.query.to;
  }
  const rows = await Expense.findAll({
    where,
    include: [{ model: ExpenseCategory, as: 'category' }],
    order: [['occurredAt', 'DESC']],
  });
  res.json(rows);
}

async function create(req, res) {
  const data = expenseSchema.parse(req.body);
  const result = await sequelize.transaction(async (t) => {
    const row = await Expense.create(
      { ...data, userId: req.user.id },
      { transaction: t },
    );
    await Cashflow.create(
      {
        type: 'out',
        source: 'expense',
        amount: data.amount,
        description: data.title,
        occurredAt: dayjs(data.occurredAt).toDate(),
        expenseId: row.id,
      },
      { transaction: t },
    );
    return row;
  });
  res.status(201).json(result);
}

async function update(req, res) {
  const id = idParam.parse(req.params.id);
  const data = expenseSchema.parse(req.body);
  const row = await Expense.findByPk(id);
  if (!row) throw new HttpError(404, 'Pengeluaran tidak ditemukan');
  await sequelize.transaction(async (t) => {
    Object.assign(row, data);
    await row.save({ transaction: t });
    const cf = await Cashflow.findOne({ where: { expenseId: id }, transaction: t });
    if (cf) {
      cf.amount = data.amount;
      cf.description = data.title;
      cf.occurredAt = dayjs(data.occurredAt).toDate();
      await cf.save({ transaction: t });
    }
  });
  res.json(row);
}

async function remove(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await Expense.findByPk(id);
  if (!row) throw new HttpError(404, 'Pengeluaran tidak ditemukan');
  await sequelize.transaction(async (t) => {
    await Cashflow.destroy({ where: { expenseId: id }, transaction: t });
    await row.destroy({ transaction: t });
  });
  res.status(204).end();
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  removeCategory,
  list,
  create,
  update,
  remove,
};
