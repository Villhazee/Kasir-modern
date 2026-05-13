const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const menuRoutes = require('./menuRoutes');
const ingredientRoutes = require('./ingredientRoutes');
const transactionRoutes = require('./transactionRoutes');
const expenseRoutes = require('./expenseRoutes');
const reportRoutes = require('./reportRoutes');
const paymentRoutes = require('./paymentRoutes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/menus', menuRoutes);
router.use('/ingredients', ingredientRoutes);
router.use('/transactions', transactionRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/payments', paymentRoutes);

module.exports = router;
