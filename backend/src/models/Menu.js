const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Menu',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.STRING(500) },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0 },
      },
      cost: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, validate: { min: 0 } },
      imageUrl: { type: DataTypes.STRING(500) },
      categoryId: { type: DataTypes.INTEGER, allowNull: true },
      available: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'menus', timestamps: true },
  );
