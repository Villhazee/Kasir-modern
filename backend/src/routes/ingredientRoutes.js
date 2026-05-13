const express = require('express');
const c = require('../controllers/ingredientController');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', c.list);
router.get('/low-stock', c.lowStock);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.patch('/:id/stock', requireRole('admin'), c.adjustStock);
router.delete('/:id', requireRole('admin'), c.remove);

module.exports = router;
