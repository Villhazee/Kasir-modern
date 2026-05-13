const dayjs = require('dayjs');
const { Op, fn, col, literal } = require('sequelize');
const {
  Transaction,
  TransactionDetail,
  Expense,
  Ingredient,
  Cashflow,
  PaymentMethod,
  Payment,
} = require('../models');

function dateRange(from, to) {
  const start = from ? dayjs(from).startOf('day').toDate() : dayjs().startOf('month').toDate();
  const end = to ? dayjs(to).endOf('day').toDate() : dayjs().endOf('day').toDate();
  return { start, end };
}

async function salesReport(from, to) {
  const { start, end } = dateRange(from, to);
  const transactions = await Transaction.findAll({
    where: { paymentStatus: 'paid', paidAt: { [Op.between]: [start, end] } },
    include: [{ model: TransactionDetail, as: 'items' }],
    order: [['paidAt', 'DESC']],
  });
  const total = transactions.reduce((s, t) => s + Number(t.total), 0);
  return { from: start, to: end, count: transactions.length, total, transactions };
}

async function expenseReport(from, to) {
  const { start, end } = dateRange(from, to);
  const expenses = await Expense.findAll({
    where: { occurredAt: { [Op.between]: [start, end] } },
    order: [['occurredAt', 'DESC']],
  });
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  return { from: start, to: end, count: expenses.length, total, expenses };
}

async function stockReport() {
  const ingredients = await Ingredient.findAll({ order: [['name', 'ASC']] });
  return ingredients.map((i) => ({
    id: i.id,
    name: i.name,
    unit: i.unit,
    stock: Number(i.stock),
    minStock: Number(i.minStock),
    costPerUnit: Number(i.costPerUnit),
    low: Number(i.stock) <= Number(i.minStock),
  }));
}

async function profitLossReport(from, to) {
  const sales = await salesReport(from, to);
  const expenses = await expenseReport(from, to);
  const grossIncome = sales.total;
  const totalExpense = expenses.total;
  const netProfit = grossIncome - totalExpense;
  return {
    from: sales.from,
    to: sales.to,
    income: grossIncome,
    expense: totalExpense,
    profit: netProfit,
  };
}

async function dashboardSummary() {
  const todayStart = dayjs().startOf('day').toDate();
  const todayEnd = dayjs().endOf('day').toDate();
  const last7 = dayjs().subtract(6, 'day').startOf('day').toDate();

  const todayTx = await Transaction.findAll({
    where: { paymentStatus: 'paid', paidAt: { [Op.between]: [todayStart, todayEnd] } },
  });
  const todaySales = todayTx.reduce((s, t) => s + Number(t.total), 0);

  const todayExpenseRows = await Expense.findAll({
    where: { occurredAt: dayjs().format('YYYY-MM-DD') },
  });
  const todayExpense = todayExpenseRows.reduce((s, e) => s + Number(e.amount), 0);

  const dailyChart = await Transaction.findAll({
    where: { paymentStatus: 'paid', paidAt: { [Op.between]: [last7, todayEnd] } },
    attributes: [
      [fn('DATE', col('paidAt')), 'date'],
      [fn('SUM', col('total')), 'total'],
      [fn('COUNT', col('id')), 'count'],
    ],
    group: [literal('DATE(`paidAt`)')],
    order: [[literal('DATE(`paidAt`)'), 'ASC']],
    raw: true,
  });

  const topMenus = await TransactionDetail.findAll({
    attributes: [
      'menuId',
      'menuName',
      [fn('SUM', col('TransactionDetail.quantity')), 'qty'],
      [fn('SUM', col('TransactionDetail.subtotal')), 'omzet'],
    ],
    include: [
      {
        model: Transaction,
        as: 'transaction',
        attributes: [],
        where: { paymentStatus: 'paid' },
      },
    ],
    group: ['TransactionDetail.menuId', 'TransactionDetail.menuName'],
    order: [[fn('SUM', col('TransactionDetail.quantity')), 'DESC']],
    limit: 5,
    raw: true,
  });

  const ingredients = await Ingredient.findAll();
  const lowStock = ingredients
    .filter((i) => Number(i.stock) <= Number(i.minStock))
    .map((i) => ({
      id: i.id,
      name: i.name,
      unit: i.unit,
      stock: Number(i.stock),
      minStock: Number(i.minStock),
    }));

  const paymentBreakdown = await Payment.findAll({
    where: { status: 'paid', paidAt: { [Op.between]: [todayStart, todayEnd] } },
    attributes: ['methodCode', [fn('SUM', col('amount')), 'total'], [fn('COUNT', col('Payment.id')), 'count']],
    include: [{ model: PaymentMethod, as: 'method', attributes: ['name', 'type'] }],
    group: ['methodCode', 'method.id', 'method.name', 'method.type'],
    raw: true,
    nest: true,
  });

  return {
    todaySales,
    todayIncome: todaySales,
    todayExpense,
    todayProfit: todaySales - todayExpense,
    dailyChart,
    topMenus,
    lowStock,
    paymentBreakdown,
  };
}

async function cashflowReport(from, to) {
  const { start, end } = dateRange(from, to);
  const rows = await Cashflow.findAll({
    where: { occurredAt: { [Op.between]: [start, end] } },
    order: [['occurredAt', 'ASC']],
  });
  let balance = 0;
  const items = rows.map((r) => {
    const amt = Number(r.amount);
    balance += r.type === 'in' ? amt : -amt;
    return {
      id: r.id,
      type: r.type,
      source: r.source,
      amount: amt,
      description: r.description,
      occurredAt: r.occurredAt,
      balance,
    };
  });
  const totalIn = rows.filter((r) => r.type === 'in').reduce((s, r) => s + Number(r.amount), 0);
  const totalOut = rows.filter((r) => r.type === 'out').reduce((s, r) => s + Number(r.amount), 0);
  return { from: start, to: end, totalIn, totalOut, balance: totalIn - totalOut, items };
}

module.exports = {
  salesReport,
  expenseReport,
  stockReport,
  profitLossReport,
  dashboardSummary,
  cashflowReport,
};
