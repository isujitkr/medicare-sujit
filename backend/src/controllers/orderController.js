const { Op } = require('sequelize');
const { Order, OrderItem, Medicine } = require('../models');
const service = require('../services/orderService');
const ApiError = require('../utils/ApiError');
const { ownerWhere, patientInclude, findOwned } = require('../utils/scope');
const { listPage, like } = require('../utils/query');

const include = [patientInclude, { model: OrderItem, as: 'items', separate: true, include: Medicine }];

async function list(req, res) {
  const { q, status } = req.query;
  const and = [ownerWhere(req.user)];
  if (status) and.push({ status });
  if (q) and.push({ '$patient.user.name$': like(q) });
  res.json(await listPage(Order, req.query, { where: { [Op.and]: and }, include, order: [['createdAt', 'DESC'], ['id', 'DESC']] }));
}

const create = async (req, res) => res.status(201).json(await service.createOrder(req.user.patient.id, req.body));

// Pharmacist/admin deliver or cancel. A patient may only cancel their own order.
async function setStatus(req, res) {
  const order = await findOwned(Order, req.params.id, req.user);
  if (req.user.role === 'PATIENT' && req.body.status !== 'CANCELLED') {
    throw new ApiError(403, 'You can only cancel your order');
  }
  res.json(await service.changeStatus(order.id, req.body.status));
}

module.exports = { list, create, setStatus };
