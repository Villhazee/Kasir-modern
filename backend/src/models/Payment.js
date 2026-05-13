const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Payment',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      transactionId: { type: DataTypes.INTEGER, allowNull: false },
      paymentMethodId: { type: DataTypes.INTEGER, allowNull: true },
      methodCode: { type: DataTypes.STRING(40), allowNull: false },
      amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, validate: { min: 0 } },
      status: { type: DataTypes.ENUM('pending', 'paid', 'failed'), allowNull: false, defaultValue: 'pending' },
      referenceId: { type: DataTypes.STRING(120) },
      qrisPayload: { type: DataTypes.TEXT },
      qrisImage: { type: DataTypes.TEXT('long') },
      paidAt: { type: DataTypes.DATE },
      rawResponse: { type: DataTypes.TEXT('long') },
    },
    { tableName: 'payments', timestamps: true },
  );
