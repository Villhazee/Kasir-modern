const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Cashflow',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      type: { type: DataTypes.ENUM('in', 'out'), allowNull: false },
      source: { type: DataTypes.ENUM('transaction', 'expense', 'manual'), allowNull: false },
      amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, validate: { min: 0 } },
      description: { type: DataTypes.STRING(255) },
      occurredAt: { type: DataTypes.DATE, allowNull: false },
      transactionId: { type: DataTypes.INTEGER, allowNull: true },
      expenseId: { type: DataTypes.INTEGER, allowNull: true },
    },
    {
      tableName: 'cashflow',
      timestamps: true,
      indexes: [{ fields: ['occurredAt'] }, { fields: ['type'] }, { fields: ['source'] }],
    },
  );
