const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Transaction',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      userId: { type: DataTypes.INTEGER, allowNull: true },
      subtotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      discount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      tax: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      paid: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      change: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      status: {
        type: DataTypes.ENUM('pending', 'paid', 'failed', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending',
      },
      paymentStatus: {
        type: DataTypes.ENUM('pending', 'paid', 'failed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      paymentMethodCode: { type: DataTypes.STRING(40), allowNull: true },
      customerName: { type: DataTypes.STRING(120) },
      note: { type: DataTypes.STRING(500) },
      paidAt: { type: DataTypes.DATE },
    },
    { tableName: 'transactions', timestamps: true },
  );
