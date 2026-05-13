const express = require('express');
const auth = require('../controllers/authController');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/login', auth.login);
router.post('/register', authenticate, requireRole('admin'), auth.register);
router.get('/me', authenticate, auth.me);

module.exports = router;
