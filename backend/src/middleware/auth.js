const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');

async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Token tidak ditemukan' });
  }
  try {
    const payload = jwt.verify(token, env.jwt.secret);
    const user = await User.findByPk(payload.sub);
    if (!user || !user.active) {
      return res.status(401).json({ message: 'User tidak aktif atau tidak ditemukan' });
    }
    req.user = { id: user.id, username: user.username, role: user.role, name: user.name };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Token tidak valid', detail: err.message });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthenticated' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Tidak memiliki akses' });
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
