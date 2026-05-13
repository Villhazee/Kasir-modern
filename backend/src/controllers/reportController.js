const report = require('../services/reportService');

async function dashboard(req, res) {
  const data = await report.dashboardSummary();
  res.json(data);
}

async function sales(req, res) {
  res.json(await report.salesReport(req.query.from, req.query.to));
}

async function expenses(req, res) {
  res.json(await report.expenseReport(req.query.from, req.query.to));
}

async function stock(req, res) {
  res.json(await report.stockReport());
}

async function profitLoss(req, res) {
  res.json(await report.profitLossReport(req.query.from, req.query.to));
}

async function cashflow(req, res) {
  res.json(await report.cashflowReport(req.query.from, req.query.to));
}

module.exports = { dashboard, sales, expenses, stock, profitLoss, cashflow };
