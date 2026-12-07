const { Op } = require('sequelize');
const { sequelize, Prescription, PrescriptionItem, Medicine, Appointment } = require('../models');
const ApiError = require('../utils/ApiError');
const { ownerWhere, patientInclude, doctorInclude, findOwned, person } = require('../utils/scope');
const { listPage, like } = require('../utils/query');
const { today } = require('../utils/dates');

const include = [
  { ...patientInclude, include: person() },
  doctorInclude,
  { model: Appointment, attributes: ['id', 'appointmentDate', 'slotTime', 'reason'] },
  { model: PrescriptionItem, as: 'items', separate: true, include: Medicine },
];

async function list(req, res) {
  const { q } = req.query;
  const and = [ownerWhere(req.user)];
  if (q) and.push({ [Op.or]: [{ '$patient.user.name$': like(q) }, { '$doctor.user.name$': like(q) }] });
  res.json(await listPage(Prescription, req.query, { where: { [Op.and]: and }, include, order: [['createdAt', 'DESC']] }));
}

const get = async (req, res) => res.json(await findOwned(Prescription, req.params.id, req.user, { include }));

// Checks every medicine exists and is still sold (existing lines of this Rx may stay)
async function toItems(items, existingIds, transaction) {
  const result = [];
  for (const { medicineId, dose, frequency, duration, quantity } of items) {
    const medicine = await Medicine.findByPk(medicineId, { transaction });
    if (!medicine || (!medicine.isActive && !existingIds.includes(medicine.id))) {
      throw new ApiError(400, 'One of the selected medicines is not available');
    }
    result.push({ medicineId, dose, frequency, duration, quantity });
  }
  return result;
}

// R5: only for an existing appointment of this doctor
async function create(req, res) {
  const { appointmentId, notes, items } = req.body;
  const appointment = await findOwned(Appointment, appointmentId, req.user);
  if (['CANCELLED', 'NO_SHOW'].includes(appointment.status)) {
    throw new ApiError(400, `Cannot prescribe for a ${appointment.status} appointment`);
  }
  if (appointment.appointmentDate > today()) throw new ApiError(400, 'This visit is in the future');

  const rx = await sequelize.transaction(async (transaction) => {
    const created = await Prescription.create(
      { appointmentId, notes, doctorId: appointment.doctorId, patientId: appointment.patientId },
      { transaction }
    );
    const rows = await toItems(items, [], transaction);
    await PrescriptionItem.bulkCreate(rows.map((r) => ({ ...r, prescriptionId: created.id })), { transaction });
    return created;
  });
  res.status(201).json(rx);
}

async function update(req, res) {
  const rx = await findOwned(Prescription, req.params.id, req.user);
  await sequelize.transaction(async (transaction) => {
    const old = await PrescriptionItem.findAll({ where: { prescriptionId: rx.id }, transaction });
    const rows = await toItems(req.body.items, old.map((i) => i.medicineId), transaction);
    await rx.update({ notes: req.body.notes }, { transaction });
    await PrescriptionItem.destroy({ where: { prescriptionId: rx.id }, transaction });
    await PrescriptionItem.bulkCreate(rows.map((r) => ({ ...r, prescriptionId: rx.id })), { transaction });
  });
  res.json(rx);
}

module.exports = { list, get, create, update };
