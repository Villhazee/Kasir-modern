const { Ingredient } = require('../models');
const { ingredientSchema, stockAdjustmentSchema, idParam } = require('../validators/schemas');
const { HttpError } = require('../middleware/errorHandler');
const inventoryService = require('../services/inventoryService');

async function list(req, res) {
  const rows = await Ingredient.findAll({ order: [['name', 'ASC']] });
  res.json(rows);
}

async function create(req, res) {
  const data = ingredientSchema.parse(req.body);
  const row = await Ingredient.create(data);
  res.status(201).json(row);
}

async function update(req, res) {
  const id = idParam.parse(req.params.id);
  const data = ingredientSchema.parse(req.body);
  const row = await Ingredient.findByPk(id);
  if (!row) throw new HttpError(404, 'Bahan baku tidak ditemukan');
  Object.assign(row, data);
  await row.save();
  res.json(row);
}

async function adjustStock(req, res) {
  const id = idParam.parse(req.params.id);
  const { delta } = stockAdjustmentSchema.parse(req.body);
  const row = await Ingredient.findByPk(id);
  if (!row) throw new HttpError(404, 'Bahan baku tidak ditemukan');
  const next = Number(row.stock) + Number(delta);
  if (next < 0) throw new HttpError(400, 'Stok tidak boleh minus');
  row.stock = next;
  await row.save();
  res.json(row);
}

async function remove(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await Ingredient.findByPk(id);
  if (!row) throw new HttpError(404, 'Bahan baku tidak ditemukan');
  await row.destroy();
  res.status(204).end();
}

async function lowStock(req, res) {
  const items = await inventoryService.lowStockIngredients();
  res.json(items);
}

module.exports = { list, create, update, adjustStock, remove, lowStock };
