const express = require('express');
const c = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/dashboard', c.dashboard);
router.get('/sales', c.sales);
router.get('/expenses', c.expenses);
router.get('/stock', c.stock);
router.get('/profit-loss', c.profitLoss);
router.get('/cashflow', c.cashflow);

module.exports = router;
