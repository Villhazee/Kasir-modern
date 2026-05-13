const express = require('express');
const c = require('../controllers/menuController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();
router.use(authenticate);

// Kategori
router.get('/categories', c.listCategories);
router.post('/categories', requireRole('admin'), c.createCategory);
router.put('/categories/:id', requireRole('admin'), c.updateCategory);
router.delete('/categories/:id', requireRole('admin'), c.removeCategory);

// Menu
router.get('/', c.list);
router.get('/:id', c.detail);
router.post('/', requireRole('admin'), upload.single('image'), c.create);
router.put('/:id', requireRole('admin'), upload.single('image'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

// Resep
router.get('/:id/recipe', c.getRecipe);
router.put('/:id/recipe', requireRole('admin'), c.setRecipe);

module.exports = router;
