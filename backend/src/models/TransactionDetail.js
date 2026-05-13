const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'TransactionDetail',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      transactionId: { type: DataTypes.INTEGER, allowNull: false },
      menuId: { type: DataTypes.INTEGER, allowNull: false },
      menuName: { type: DataTypes.STRING(120), allowNull: false },
      price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 } },
      quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
      subtotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, validate: { min: 0 } },
      note: { type: DataTypes.STRING(255) },
    },
    { tableName: 'transaction_details', timestamps: true },
  );
