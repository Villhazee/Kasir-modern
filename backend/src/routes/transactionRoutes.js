const express = require('express');
const c = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', c.list);
router.post('/', c.create);
router.get('/:id', c.detail);
router.post('/:id/mark-paid', c.markPaid);

module.exports = router;
