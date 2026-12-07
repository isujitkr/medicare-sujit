// R6: patients and doctors only ever see their own records
const { User, Patient, Doctor } = require('../models');
const ApiError = require('./ApiError');

const ownerWhere = (user) => {
  if (user.role === 'PATIENT') return { patientId: user.patient.id };
  if (user.role === 'DOCTOR') return { doctorId: user.doctor.id };
  return {};
};

// Safe includes: never expose password_hash
const person = (attributes = ['name', 'phone']) => ({ model: User, attributes });
const patientInclude = { model: Patient, include: person() };
const doctorInclude = { model: Doctor, include: person(['name', 'isActive']) };

// Loads a record and checks it belongs to the logged in user
async function findOwned(Model, id, user, options = {}) {
  const record = await Model.findByPk(id, options);
  if (!record) throw new ApiError(404, 'Record not found');
  const mine = Object.entries(ownerWhere(user)).every(([key, value]) => record[key] === value);
  if (!mine) throw new ApiError(403, 'You can only access your own records');
  return record;
}

module.exports = { ownerWhere, patientInclude, doctorInclude, person, findOwned };
