const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');
const {
  User,
  MenuCategory,
  Menu,
  Ingredient,
  MenuRecipe,
  ExpenseCategory,
  PaymentMethod,
} = require('../models');

async function seed() {
  await sequelize.sync({ force: true });

  // Users
  const adminHash = await bcrypt.hash('admin123', 10);
  const kasirHash = await bcrypt.hash('kasir123', 10);
  await User.bulkCreate([
    { username: 'admin', name: 'Administrator', passwordHash: adminHash, role: 'admin' },
    { username: 'kasir', name: 'Kasir 1', passwordHash: kasirHash, role: 'kasir' },
  ]);

  // Menu categories
  const [makanan, minuman, snack] = await MenuCategory.bulkCreate([
    { name: 'Makanan', description: 'Menu utama' },
    { name: 'Minuman', description: 'Aneka minuman' },
    { name: 'Snack', description: 'Camilan' },
  ]);

  // Ingredients
  const ingredients = await Ingredient.bulkCreate([
    { name: 'Nasi', unit: 'porsi', stock: 100, minStock: 10, costPerUnit: 3000 },
    { name: 'Telur', unit: 'pcs', stock: 50, minStock: 10, costPerUnit: 2500 },
    { name: 'Minyak', unit: 'ml', stock: 5000, minStock: 500, costPerUnit: 30 },
    { name: 'Ayam', unit: 'pcs', stock: 30, minStock: 5, costPerUnit: 12000 },
    { name: 'Es Batu', unit: 'pcs', stock: 200, minStock: 20, costPerUnit: 200 },
    { name: 'Teh', unit: 'sachet', stock: 100, minStock: 10, costPerUnit: 500 },
    { name: 'Gula', unit: 'gram', stock: 5000, minStock: 500, costPerUnit: 15 },
    { name: 'Kopi', unit: 'sachet', stock: 80, minStock: 10, costPerUnit: 1500 },
    { name: 'Tepung', unit: 'gram', stock: 3000, minStock: 500, costPerUnit: 10 },
  ]);

  const byName = Object.fromEntries(ingredients.map((i) => [i.name, i]));

  // Menus
  const menus = await Menu.bulkCreate([
    { name: 'Nasi Goreng Spesial', price: 18000, cost: 9000, categoryId: makanan.id, available: true },
    { name: 'Ayam Goreng', price: 22000, cost: 14000, categoryId: makanan.id, available: true },
    { name: 'Es Teh Manis', price: 5000, cost: 1500, categoryId: minuman.id, available: true },
    { name: 'Kopi Hitam', price: 8000, cost: 2500, categoryId: minuman.id, available: true },
    { name: 'Pisang Goreng', price: 12000, cost: 5000, categoryId: snack.id, available: true },
  ]);

  const findMenu = (name) => menus.find((m) => m.name === name);

  // Recipes
  await MenuRecipe.bulkCreate([
    { menuId: findMenu('Nasi Goreng Spesial').id, ingredientId: byName['Nasi'].id, quantity: 1 },
    { menuId: findMenu('Nasi Goreng Spesial').id, ingredientId: byName['Telur'].id, quantity: 1 },
    { menuId: findMenu('Nasi Goreng Spesial').id, ingredientId: byName['Minyak'].id, quantity: 15 },

    { menuId: findMenu('Ayam Goreng').id, ingredientId: byName['Ayam'].id, quantity: 1 },
    { menuId: findMenu('Ayam Goreng').id, ingredientId: byName['Minyak'].id, quantity: 25 },

    { menuId: findMenu('Es Teh Manis').id, ingredientId: byName['Teh'].id, quantity: 1 },
    { menuId: findMenu('Es Teh Manis').id, ingredientId: byName['Gula'].id, quantity: 15 },
    { menuId: findMenu('Es Teh Manis').id, ingredientId: byName['Es Batu'].id, quantity: 3 },

    { menuId: findMenu('Kopi Hitam').id, ingredientId: byName['Kopi'].id, quantity: 1 },
    { menuId: findMenu('Kopi Hitam').id, ingredientId: byName['Gula'].id, quantity: 10 },

    { menuId: findMenu('Pisang Goreng').id, ingredientId: byName['Tepung'].id, quantity: 50 },
    { menuId: findMenu('Pisang Goreng').id, ingredientId: byName['Minyak'].id, quantity: 20 },
  ]);

  // Expense categories
  await ExpenseCategory.bulkCreate([
    { name: 'Bahan Baku', description: 'Pembelian bahan baku' },
    { name: 'Operasional', description: 'Gas, listrik, air, kebersihan' },
    { name: 'Gaji', description: 'Gaji karyawan' },
    { name: 'Lainnya', description: 'Lainnya' },
  ]);

  // Payment methods
  await PaymentMethod.bulkCreate([
    { code: 'cash', name: 'Tunai', type: 'cash' },
    { code: 'qris', name: 'QRIS', type: 'qris', provider: 'mock' },
    { code: 'gopay', name: 'GoPay', type: 'ewallet', provider: 'GoPay' },
    { code: 'ovo', name: 'OVO', type: 'ewallet', provider: 'OVO' },
    { code: 'dana', name: 'DANA', type: 'ewallet', provider: 'DANA' },
    { code: 'shopeepay', name: 'ShopeePay', type: 'ewallet', provider: 'ShopeePay' },
  ]);

   
  console.log('[seed] selesai.');
  console.log('Login admin: admin / admin123');
  console.log('Login kasir: kasir / kasir123');
  process.exit(0);
}

seed().catch((err) => {
   
  console.error('[seed] gagal:', err);
  process.exit(1);
});
