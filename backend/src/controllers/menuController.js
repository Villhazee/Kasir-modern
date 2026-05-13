const path = require('path');
const { Menu, MenuCategory, MenuRecipe, Ingredient } = require('../models');
const env = require('../config/env');
const { menuSchema, idParam, recipeSchema, menuCategorySchema } = require('../validators/schemas');
const { HttpError } = require('../middleware/errorHandler');

async function listCategories(req, res) {
  const rows = await MenuCategory.findAll({ order: [['name', 'ASC']] });
  res.json(rows);
}

async function createCategory(req, res) {
  const data = menuCategorySchema.parse(req.body);
  const row = await MenuCategory.create(data);
  res.status(201).json(row);
}

async function updateCategory(req, res) {
  const id = idParam.parse(req.params.id);
  const data = menuCategorySchema.parse(req.body);
  const row = await MenuCategory.findByPk(id);
  if (!row) throw new HttpError(404, 'Kategori tidak ditemukan');
  Object.assign(row, data);
  await row.save();
  res.json(row);
}

async function removeCategory(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await MenuCategory.findByPk(id);
  if (!row) throw new HttpError(404, 'Kategori tidak ditemukan');
  await row.destroy();
  res.status(204).end();
}

async function list(req, res) {
  const where = {};
  if (req.query.categoryId) where.categoryId = Number(req.query.categoryId);
  if (req.query.available !== undefined) where.available = req.query.available === 'true';
  const menus = await Menu.findAll({
    where,
    include: [{ model: MenuCategory, as: 'category' }],
    order: [['name', 'ASC']],
  });
  res.json(menus);
}

async function detail(req, res) {
  const id = idParam.parse(req.params.id);
  const menu = await Menu.findByPk(id, {
    include: [
      { model: MenuCategory, as: 'category' },
      {
        model: MenuRecipe,
        as: 'recipes',
        include: [{ model: Ingredient, as: 'ingredient' }],
      },
    ],
  });
  if (!menu) throw new HttpError(404, 'Menu tidak ditemukan');
  res.json(menu);
}

function buildImageUrl(req) {
  if (!req.file) return undefined;
  return `${env.upload.publicBaseUrl.replace(/\/$/, '')}/uploads/${path.basename(req.file.filename)}`;
}

async function create(req, res) {
  const data = menuSchema.parse(req.body);
  const imageUrl = buildImageUrl(req);
  const row = await Menu.create({ ...data, imageUrl: imageUrl || data.imageUrl || null });
  res.status(201).json(row);
}

async function update(req, res) {
  const id = idParam.parse(req.params.id);
  const data = menuSchema.parse(req.body);
  const row = await Menu.findByPk(id);
  if (!row) throw new HttpError(404, 'Menu tidak ditemukan');
  const imageUrl = buildImageUrl(req);
  Object.assign(row, data);
  if (imageUrl) row.imageUrl = imageUrl;
  await row.save();
  res.json(row);
}

async function remove(req, res) {
  const id = idParam.parse(req.params.id);
  const row = await Menu.findByPk(id);
  if (!row) throw new HttpError(404, 'Menu tidak ditemukan');
  await row.destroy();
  res.status(204).end();
}

async function setRecipe(req, res) {
  const id = idParam.parse(req.params.id);
  const data = recipeSchema.parse(req.body);
  const menu = await Menu.findByPk(id);
  if (!menu) throw new HttpError(404, 'Menu tidak ditemukan');

  await MenuRecipe.destroy({ where: { menuId: id } });
  for (const item of data.items) {
    await MenuRecipe.create({
      menuId: id,
      ingredientId: item.ingredientId,
      quantity: item.quantity,
    });
  }
  const recipes = await MenuRecipe.findAll({
    where: { menuId: id },
    include: [{ model: Ingredient, as: 'ingredient' }],
  });
  res.json(recipes);
}

async function getRecipe(req, res) {
  const id = idParam.parse(req.params.id);
  const recipes = await MenuRecipe.findAll({
    where: { menuId: id },
    include: [{ model: Ingredient, as: 'ingredient' }],
  });
  res.json(recipes);
}

module.exports = {
  list,
  detail,
  create,
  update,
  remove,
  listCategories,
  createCategory,
  updateCategory,
  removeCategory,
  setRecipe,
  getRecipe,
};
