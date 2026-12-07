// Booking rules R1, R2, R3, R9
const { Op } = require('sequelize');
const { Appointment, Doctor, User, Patient } = require('../models');
const ApiError = require('../utils/ApiError');
const { isPast, today } = require('../utils/dates');
const { slotTimes } = require('./slotService');

async function checkSlot({ doctorId, patientId, date, time, ignoreId = 0 }) {
  const doctor = await Doctor.findByPk(doctorId, { include: User });
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  if (!doctor.isAvailable || !doctor.user.isActive) throw new ApiError(400, 'Doctor is not available for booking');
  if (isPast(date, time) || !slotTimes(doctor, date).includes(time)) throw new ApiError(400, 'Invalid date/slot');

  const sameTime = {
    appointmentDate: date,
    slotTime: `${time}:00`,
    status: { [Op.ne]: 'CANCELLED' },
    id: { [Op.ne]: ignoreId },
  };
  if (await Appointment.findOne({ where: { ...sameTime, doctorId } })) {
    throw new ApiError(409, 'Slot already booked');
  }
  if (await Appointment.findOne({ where: { ...sameTime, patientId } })) {
    throw new ApiError(409, 'You already have an appointment at this time');
  }
  return doctor;
}

// If two requests pass checkSlot together, the unique keys in the DB reject the second one (409)
async function book({ doctorId, patientId, date, time, reason }) {
  if (!(await Patient.findByPk(patientId))) throw new ApiError(404, 'Patient not found');
  const doctor = await checkSlot({ doctorId, patientId, date, time });
  return Appointment.create({
    doctorId, patientId, reason,
    appointmentDate: date,
    slotTime: `${time}:00`,
    fee: doctor.consultationFee,
  });
}

const requireConfirmed = (appointment, action) => {
  if (appointment.status !== 'CONFIRMED') {
    throw new ApiError(409, `Cannot ${action} an appointment that is ${appointment.status}`);
  }
};

async function cancel(appointment) {
  requireConfirmed(appointment, 'cancel');
  return appointment.update({ status: 'CANCELLED' });
}

async function reschedule(appointment, { date, time }) {
  requireConfirmed(appointment, 'reschedule');
  await checkSlot({
    doctorId: appointment.doctorId,
    patientId: appointment.patientId,
    date, time,
    ignoreId: appointment.id,
  });
  return appointment.update({ appointmentDate: date, slotTime: `${time}:00` });
}

// Doctor marks Completed / No-show
async function setStatus(appointment, status) {
  requireConfirmed(appointment, 'update');
  if (appointment.appointmentDate > today()) throw new ApiError(400, 'This visit is in the future');
  return appointment.update({ status });
}

module.exports = { book, cancel, reschedule, setStatus };
