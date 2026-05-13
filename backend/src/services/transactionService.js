const { sequelize, Menu, Transaction, TransactionDetail, Cashflow } = require('../models');
const { generateTransactionCode } = require('../utils/code');
const { HttpError } = require('../middleware/errorHandler');
const inventory = require('./inventoryService');
const paymentService = require('./paymentService');

/**
 * Buat transaksi baru lengkap dengan items, validasi stok, dan pembayaran.
 * Input:
 *  - userId
 *  - items: [{ menuId, quantity, note? }]
 *  - paymentMethodCode
 *  - paid (untuk cash)
 *  - discount, tax (optional)
 *  - customerName, note (optional)
 */
async function createTransaction(input) {
  const { userId, items, paymentMethodCode, paid = 0, discount = 0, tax = 0, customerName, note } = input;
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'Transaksi tidak boleh kosong');
  }

  return sequelize.transaction(async (t) => {
    const menuIds = items.map((i) => i.menuId);
    const menus = await Menu.findAll({ where: { id: menuIds }, transaction: t });
    const menuMap = new Map(menus.map((m) => [m.id, m]));

    let subtotal = 0;
    const detailRows = items.map((item) => {
      const menu = menuMap.get(item.menuId);
      if (!menu) throw new HttpError(400, `Menu id ${item.menuId} tidak ditemukan`);
      if (!menu.available) throw new HttpError(400, `Menu ${menu.name} tidak tersedia`);
      if (item.quantity <= 0) throw new HttpError(400, `Qty untuk ${menu.name} harus > 0`);
      const lineSubtotal = Number(menu.price) * Number(item.quantity);
      subtotal += lineSubtotal;
      return {
        menuId: menu.id,
        menuName: menu.name,
        price: menu.price,
        quantity: item.quantity,
        subtotal: lineSubtotal,
        note: item.note || null,
      };
    });

    const total = Math.max(0, subtotal - Number(discount) + Number(tax));
    const code = generateTransactionCode();

    const transaction = await Transaction.create(
      {
        code,
        userId,
        subtotal,
        discount,
        tax,
        total,
        paid,
        change: 0,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethodCode,
        customerName,
        note,
      },
      { transaction: t },
    );

    for (const row of detailRows) {
      await TransactionDetail.create({ ...row, transactionId: transaction.id }, { transaction: t });
    }

    // Deduct stock berdasarkan resep
    await inventory.deductStock(items, t);

    // Resolve payment method untuk validasi (mis. cash harus paid >= total)
    const methodInfo = await paymentService.findPaymentMethodByCode(paymentMethodCode);
    if (methodInfo.type === 'cash' && Number(paid) < total) {
      throw new HttpError(400, 'Pembayaran tunai kurang dari total');
    }

    // Amount yang dicatat di Payment = total (untuk konsistensi laporan).
    const { payment, method } = await paymentService.createPayment({
      transaction,
      methodCode: paymentMethodCode,
      amount: total,
      dbTransaction: t,
    });

    // Jika cash dan paid >= total => langsung lunas
    if (method.type === 'cash') {
      const change = Math.max(0, Number(paid) - total);
      transaction.change = change;
      transaction.paymentStatus = 'paid';
      transaction.status = 'paid';
      transaction.paidAt = new Date();
      await transaction.save({ transaction: t });

      await Cashflow.create(
        {
          type: 'in',
          source: 'transaction',
          amount: total,
          description: `Pemasukan transaksi ${transaction.code}`,
          occurredAt: new Date(),
          transactionId: transaction.id,
        },
        { transaction: t },
      );
    }

    return { transaction, payment };
  });
}

module.exports = { createTransaction };
