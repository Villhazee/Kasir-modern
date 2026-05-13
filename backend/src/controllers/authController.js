const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signToken } = require('../utils/jwt');
const { loginSchema, registerSchema } = require('../validators/schemas');
const { HttpError } = require('../middleware/errorHandler');

async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ where: { username: data.username } });
  if (!user || !user.active) throw new HttpError(401, 'Username atau password salah');
  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) throw new HttpError(401, 'Username atau password salah');
  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  });
}

async function register(req, res) {
  const data = registerSchema.parse(req.body);
  const exists = await User.findOne({ where: { username: data.username } });
  if (exists) throw new HttpError(409, 'Username sudah dipakai');
  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    username: data.username,
    name: data.name,
    role: data.role,
    passwordHash,
  });
  res.status(201).json({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
  });
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { login, register, me };
