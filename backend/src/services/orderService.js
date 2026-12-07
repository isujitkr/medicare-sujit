// Pharmacy rules R4 (stock never negative) and R8 (no expired medicines)
const { sequelize, Medicine, Order, OrderItem, Prescription } = require('../models');
const ApiError = require('../utils/ApiError');
const { today } = require('../utils/dates');

async function createOrder(patientId, { items, prescriptionId }) {
  if (prescriptionId) {
    const rx = await Prescription.findOne({ where: { id: prescriptionId, patientId } });
    if (!rx) throw new ApiError(404, 'Prescription not found');
  }

  // Merge duplicate lines
  const wanted = new Map();
  for (const { medicineId, quantity } of items) {
    wanted.set(Number(medicineId), (wanted.get(Number(medicineId)) || 0) + Number(quantity));
  }

  // One transaction: either every line succeeds or nothing changes
  return sequelize.transaction(async (transaction) => {
    const lines = [];
    // Lock rows in id order, so two orders cannot deadlock or oversell
    for (const [medicineId, qty] of [...wanted].sort((a, b) => a[0] - b[0])) {
      const medicine = await Medicine.findByPk(medicineId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!medicine || !medicine.isActive) throw new ApiError(404, 'Medicine not found');
      if (medicine.expiryDate < today()) throw new ApiError(400, `${medicine.name} is expired and cannot be ordered`);
      if (medicine.stock === 0) throw new ApiError(400, `${medicine.name} is out of stock`);
      if (qty > medicine.stock) throw new ApiError(400, `Only ${medicine.stock} left in stock for ${medicine.name}`);

      await medicine.update({ stock: medicine.stock - qty }, { transaction });
      lines.push({ medicineId, qty, price: medicine.price });
    }

    const totalAmount = lines.reduce((sum, l) => sum + l.price * l.qty, 0).toFixed(2);
    const order = await Order.create({ patientId, prescriptionId: prescriptionId || null, totalAmount }, { transaction });
    await OrderItem.bulkCreate(lines.map((l) => ({ ...l, orderId: order.id })), { transaction });
    return order;
  });
}

// PENDING -> DELIVERED or CANCELLED. Cancelling returns the stock.
async function changeStatus(orderId, status) {
  return sequelize.transaction(async (transaction) => {
    const order = await Order.findByPk(orderId, { transaction, lock: transaction.LOCK.UPDATE });
    if (order.status !== 'PENDING') throw new ApiError(409, `Order is already ${order.status}`);

    if (status === 'CANCELLED') {
      const items = await OrderItem.findAll({ where: { orderId }, transaction });
      for (const item of items) {
        await Medicine.increment('stock', { by: item.qty, where: { id: item.medicineId }, transaction });
      }
    }
    return order.update({ status }, { transaction });
  });
}

module.exports = { createOrder, changeStatus };
