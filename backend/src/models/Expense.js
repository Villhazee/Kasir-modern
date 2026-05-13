const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Expense',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      categoryId: { type: DataTypes.INTEGER, allowNull: true },
      userId: { type: DataTypes.INTEGER, allowNull: true },
      title: { type: DataTypes.STRING(150), allowNull: false },
      amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, validate: { min: 0 } },
      note: { type: DataTypes.STRING(500) },
      occurredAt: { type: DataTypes.DATEONLY, allowNull: false },
    },
    { tableName: 'expenses', timestamps: true },
  );
