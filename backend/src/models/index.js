const sequelize = require('../config/db');

const User = require('./User')(sequelize);
const MenuCategory = require('./MenuCategory')(sequelize);
const Menu = require('./Menu')(sequelize);
const Ingredient = require('./Ingredient')(sequelize);
const MenuRecipe = require('./MenuRecipe')(sequelize);
const Transaction = require('./Transaction')(sequelize);
const TransactionDetail = require('./TransactionDetail')(sequelize);
const ExpenseCategory = require('./ExpenseCategory')(sequelize);
const Expense = require('./Expense')(sequelize);
const Cashflow = require('./Cashflow')(sequelize);
const PaymentMethod = require('./PaymentMethod')(sequelize);
const Payment = require('./Payment')(sequelize);

// Menu <-> MenuCategory
MenuCategory.hasMany(Menu, { foreignKey: 'categoryId', as: 'menus', onDelete: 'SET NULL' });
Menu.belongsTo(MenuCategory, { foreignKey: 'categoryId', as: 'category' });

// Menu <-> Ingredient via MenuRecipe
Menu.hasMany(MenuRecipe, { foreignKey: 'menuId', as: 'recipes', onDelete: 'CASCADE' });
MenuRecipe.belongsTo(Menu, { foreignKey: 'menuId', as: 'menu' });
Ingredient.hasMany(MenuRecipe, { foreignKey: 'ingredientId', as: 'recipes', onDelete: 'CASCADE' });
MenuRecipe.belongsTo(Ingredient, { foreignKey: 'ingredientId', as: 'ingredient' });

// Transaction <-> User (kasir)
User.hasMany(Transaction, { foreignKey: 'userId', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'userId', as: 'cashier' });

// Transaction <-> TransactionDetail
Transaction.hasMany(TransactionDetail, { foreignKey: 'transactionId', as: 'items', onDelete: 'CASCADE' });
TransactionDetail.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction' });
Menu.hasMany(TransactionDetail, { foreignKey: 'menuId', as: 'transactionDetails' });
TransactionDetail.belongsTo(Menu, { foreignKey: 'menuId', as: 'menu' });

// Expense <-> ExpenseCategory
ExpenseCategory.hasMany(Expense, { foreignKey: 'categoryId', as: 'expenses' });
Expense.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
User.hasMany(Expense, { foreignKey: 'userId', as: 'expenses' });
Expense.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Payment <-> Transaction & PaymentMethod
Transaction.hasMany(Payment, { foreignKey: 'transactionId', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction' });
PaymentMethod.hasMany(Payment, { foreignKey: 'paymentMethodId', as: 'payments' });
Payment.belongsTo(PaymentMethod, { foreignKey: 'paymentMethodId', as: 'method' });

// Cashflow associations (polymorphic-ish via type + refId, but FKs for transactions/expenses tracked)
Transaction.hasOne(Cashflow, { foreignKey: 'transactionId', as: 'cashflow', constraints: false });
Cashflow.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction', constraints: false });
Expense.hasOne(Cashflow, { foreignKey: 'expenseId', as: 'cashflow', constraints: false });
Cashflow.belongsTo(Expense, { foreignKey: 'expenseId', as: 'expense', constraints: false });

module.exports = {
  sequelize,
  User,
  MenuCategory,
  Menu,
  Ingredient,
  MenuRecipe,
  Transaction,
  TransactionDetail,
  ExpenseCategory,
  Expense,
  Cashflow,
  PaymentMethod,
  Payment,
};
