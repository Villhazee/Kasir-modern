const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'MenuRecipe',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      menuId: { type: DataTypes.INTEGER, allowNull: false },
      ingredientId: { type: DataTypes.INTEGER, allowNull: false },
      quantity: { type: DataTypes.DECIMAL(12, 3), allowNull: false, validate: { min: 0 } },
    },
    {
      tableName: 'menu_recipes',
      timestamps: true,
      indexes: [{ unique: true, fields: ['menuId', 'ingredientId'] }],
    },
  );
