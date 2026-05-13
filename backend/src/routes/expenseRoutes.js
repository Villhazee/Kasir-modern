const express = require('express');
const c = require('../controllers/expenseController');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/categories', c.listCategories);
router.post('/categories', requireRole('admin'), c.createCategory);
router.put('/categories/:id', requireRole('admin'), c.updateCategory);
router.delete('/categories/:id', requireRole('admin'), c.removeCategory);

router.get('/', c.list);
router.post('/', c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

module.exports = router;
