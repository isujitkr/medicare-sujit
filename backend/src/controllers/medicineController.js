const { Op } = require('sequelize');
const { Medicine } = require('../models');
const ApiError = require('../utils/ApiError');
const { listPage, like } = require('../utils/query');
const { pick } = require('../utils/pick');
const { today } = require('../utils/dates');

const LOW_STOCK = 10;
const FIELDS = ['name', 'category', 'description', 'price', 'stock', 'expiryDate', 'isActive'];

const view = (m) => ({ ...m.toJSON(), lowStock: m.stock > 0 && m.stock < LOW_STOCK, expired: m.expiryDate < today() });

// ?q= &category= &filter=low|out|expired
async function list(req, res) {
  const { q, category, filter } = req.query;
  const where = {};
  // Only pharmacist and admin see removed medicines
  if (!['PHARMACIST', 'ADMIN'].includes(req.user.role)) where.isActive = true;
  if (q) where[Op.or] = [{ name: like(q) }, { category: like(q) }];
  if (category) where.category = category;
  if (filter === 'low') where.stock = { [Op.gt]: 0, [Op.lt]: LOW_STOCK };
  if (filter === 'out') where.stock = 0;
  if (filter === 'expired') where.expiryDate = { [Op.lt]: today() };

  const result = await listPage(Medicine, req.query, { where, order: [['name', 'ASC']] });
  res.json({ ...result, data: result.data.map(view) });
}

async function find(id) {
  const medicine = await Medicine.findByPk(id);
  if (!medicine) throw new ApiError(404, 'Medicine not found');
  return medicine;
}

const create = async (req, res) => res.status(201).json(view(await Medicine.create(pick(req.body, FIELDS))));

async function update(req, res) {
  const medicine = await find(req.params.id);
  res.json(view(await medicine.update(pick(req.body, FIELDS))));
}

// Soft delete, so old prescriptions and orders keep working
async function remove(req, res) {
  await (await find(req.params.id)).update({ isActive: false });
  res.json({ message: 'Medicine removed' });
}

module.exports = { list, create, update, remove, view, LOW_STOCK };
