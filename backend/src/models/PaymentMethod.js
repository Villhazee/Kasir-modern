const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'PaymentMethod',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      type: { type: DataTypes.ENUM('cash', 'ewallet', 'qris', 'card'), allowNull: false },
      provider: { type: DataTypes.STRING(60) },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'payment_methods', timestamps: true },
  );
