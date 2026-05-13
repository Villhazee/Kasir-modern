const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'ExpenseCategory',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255) },
    },
    { tableName: 'expense_categories', timestamps: true },
  );
