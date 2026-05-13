const express = require('express');
const c = require('../controllers/paymentController');
const { authenticate, requireRole } = require('../middleware/auth');
const env = require('../config/env');

const router = express.Router();

// Webhook publik (tanpa JWT), divalidasi via secret header opsional.
router.post('/webhook', (req, res, next) => {
  const provided = req.headers['x-webhook-secret'];
  if (env.payment.webhookSecret && provided !== env.payment.webhookSecret) {
    return res.status(401).json({ message: 'Webhook secret tidak valid' });
  }
  return next();
}, c.webhook);

router.use(authenticate);

router.get('/methods', c.listMethods);
router.post('/methods', requireRole('admin'), c.createMethod);
router.put('/methods/:id', requireRole('admin'), c.updateMethod);
router.delete('/methods/:id', requireRole('admin'), c.removeMethod);

router.get('/', c.listPayments);
router.get('/:id', c.detail);
router.post('/:id/confirm', requireRole('admin'), c.confirmPayment);

module.exports = router;
