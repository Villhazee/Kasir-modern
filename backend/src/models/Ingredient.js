const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Ingredient',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      unit: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pcs' },
      stock: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0, validate: { min: 0 } },
      minStock: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0, validate: { min: 0 } },
      costPerUnit: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, validate: { min: 0 } },
    },
    { tableName: 'ingredients', timestamps: true },
  );
