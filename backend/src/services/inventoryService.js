const { Ingredient, MenuRecipe, Menu } = require('../models');
const { HttpError } = require('../middleware/errorHandler');

/**
 * Hitung total kebutuhan bahan baku untuk daftar item transaksi.
 * items: [{ menuId, quantity }]
 * Returns Map<ingredientId, { ingredient, totalNeeded }>
 */
async function computeIngredientUsage(items) {
  const menuIds = items.map((i) => i.menuId);
  const recipes = await MenuRecipe.findAll({
    where: { menuId: menuIds },
    include: [{ model: Ingredient, as: 'ingredient' }, { model: Menu, as: 'menu' }],
  });

  const usage = new Map();
  for (const item of items) {
    const itemRecipes = recipes.filter((r) => r.menuId === item.menuId);
    for (const recipe of itemRecipes) {
      const ingId = recipe.ingredientId;
      const need = Number(recipe.quantity) * Number(item.quantity);
      if (!usage.has(ingId)) {
        usage.set(ingId, { ingredient: recipe.ingredient, totalNeeded: 0 });
      }
      usage.get(ingId).totalNeeded += need;
    }
  }
  return usage;
}

async function assertStockSufficient(items) {
  const usage = await computeIngredientUsage(items);
  const insufficient = [];
  for (const { ingredient, totalNeeded } of usage.values()) {
    if (Number(ingredient.stock) < totalNeeded) {
      insufficient.push({
        ingredient: ingredient.name,
        unit: ingredient.unit,
        stock: Number(ingredient.stock),
        needed: totalNeeded,
      });
    }
  }
  if (insufficient.length) {
    throw new HttpError(400, 'Stok bahan baku tidak mencukupi', insufficient);
  }
  return usage;
}

async function deductStock(items, transaction) {
  const usage = await assertStockSufficient(items);
  for (const { ingredient, totalNeeded } of usage.values()) {
    const fresh = await Ingredient.findByPk(ingredient.id, { transaction, lock: transaction.LOCK?.UPDATE });
    const next = Number(fresh.stock) - totalNeeded;
    if (next < 0) {
      throw new HttpError(400, `Stok ${fresh.name} minus`);
    }
    fresh.stock = next;
    await fresh.save({ transaction });
  }
  return usage;
}

async function lowStockIngredients() {
  const all = await Ingredient.findAll();
  return all
    .filter((i) => Number(i.stock) <= Number(i.minStock))
    .map((i) => ({
      id: i.id,
      name: i.name,
      unit: i.unit,
      stock: Number(i.stock),
      minStock: Number(i.minStock),
    }));
}

module.exports = {
  computeIngredientUsage,
  assertStockSufficient,
  deductStock,
  lowStockIngredients,
};
