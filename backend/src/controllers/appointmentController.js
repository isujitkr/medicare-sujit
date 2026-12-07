const { Op } = require('sequelize');
const { Appointment, Prescription } = require('../models');
const service = require('../services/appointmentService');
const { ownerWhere, patientInclude, doctorInclude, findOwned } = require('../utils/scope');
const { listPage, like } = require('../utils/query');
const { today } = require('../utils/dates');

const include = [patientInclude, doctorInclude, { model: Prescription, attributes: ['id'] }];

// ?when=upcoming|past|today &status= &date= &q=
async function list(req, res) {
  const { when, status, date, q } = req.query;
  const and = [ownerWhere(req.user)];

  if (when === 'upcoming') and.push({ appointmentDate: { [Op.gte]: today() }, status: 'CONFIRMED' });
  if (when === 'past') and.push({ [Op.or]: [{ appointmentDate: { [Op.lt]: today() } }, { status: { [Op.ne]: 'CONFIRMED' } }] });
  if (when === 'today') and.push({ appointmentDate: today() });
  if (status) and.push({ status });
  if (date) and.push({ appointmentDate: date });
  if (q) {
    and.push({
      [Op.or]: [{ '$patient.user.name$': like(q) }, { '$doctor.user.name$': like(q) }, { reason: like(q) }],
    });
  }

  const direction = when === 'upcoming' || when === 'today' ? 'ASC' : 'DESC';
  res.json(
    await listPage(Appointment, req.query, {
      where: { [Op.and]: and },
      include,
      order: [['appointmentDate', direction], ['slotTime', direction]],
    })
  );
}

const load = (req) => findOwned(Appointment, req.params.id, req.user, { include });

const get = async (req, res) => res.json(await load(req));

// Patients book for themselves; admin passes patientId
async function create(req, res) {
  const { doctorId, date, time, reason } = req.body;
  const patientId = req.user.role === 'PATIENT' ? req.user.patient.id : req.body.patientId;
  const appointment = await service.book({ doctorId, patientId, date, time, reason });
  res.status(201).json(appointment);
}

const cancel = async (req, res) => res.json(await service.cancel(await load(req)));
const reschedule = async (req, res) => res.json(await service.reschedule(await load(req), req.body));
const setStatus = async (req, res) => res.json(await service.setStatus(await load(req), req.body.status));

module.exports = { list, get, create, cancel, reschedule, setStatus };
