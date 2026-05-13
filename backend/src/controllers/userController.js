const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { registerSchema, updateUserSchema, idParam } = require('../validators/schemas');
const { HttpError } = require('../middleware/errorHandler');

async function list(req, res) {
  const users = await User.findAll({
    attributes: ['id', 'username', 'name', 'role', 'active', 'createdAt'],
    order: [['id', 'ASC']],
  });
  res.json(users);
}

async function create(req, res) {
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
    active: user.active,
  });
}

async function update(req, res) {
  const id = idParam.parse(req.params.id);
  const data = updateUserSchema.parse(req.body);
  const user = await User.findByPk(id);
  if (!user) throw new HttpError(404, 'User tidak ditemukan');
  if (data.name !== undefined) user.name = data.name;
  if (data.role !== undefined) user.role = data.role;
  if (data.active !== undefined) user.active = data.active;
  if (data.password) user.passwordHash = await bcrypt.hash(data.password, 10);
  await user.save();
  res.json({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    active: user.active,
  });
}

async function remove(req, res) {
  const id = idParam.parse(req.params.id);
  if (id === req.user.id) throw new HttpError(400, 'Tidak bisa menghapus diri sendiri');
  const user = await User.findByPk(id);
  if (!user) throw new HttpError(404, 'User tidak ditemukan');
  await user.destroy();
  res.status(204).end();
}

module.exports = { list, create, update, remove };
