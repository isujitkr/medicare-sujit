const { Op } = require('sequelize');
const { Appointment } = require('../models');
const { today, addDays, dayOfWeek, isPast, toMinutes, fromMinutes } = require('../utils/dates');

// All slot times of a doctor on a date, based on timings. Empty on weekly off.
function slotTimes(doctor, date) {
  const { days, start, end, slotMinutes } = doctor.timings;
  if (!days.includes(dayOfWeek(date))) return [];
  const times = [];
  for (let m = toMinutes(start); m + slotMinutes <= toMinutes(end); m += slotMinutes) {
    times.push(fromMinutes(m));
  }
  return times;
}

// Set of "doctorId|date|HH:MM" for every non-cancelled appointment in the range
async function bookedSet(doctorIds, from, to) {
  const rows = await Appointment.findAll({
    where: { doctorId: doctorIds, appointmentDate: { [Op.between]: [from, to] }, status: { [Op.ne]: 'CANCELLED' } },
    attributes: ['doctorId', 'appointmentDate', 'slotTime'],
  });
  return new Set(rows.map((a) => `${a.doctorId}|${a.appointmentDate}|${a.slotTime.slice(0, 5)}`));
}

function daySlots(doctor, date, booked) {
  return slotTimes(doctor, date).map((time) => ({
    time,
    booked: booked.has(`${doctor.id}|${date}|${time}`),
    past: isPast(date, time),
  }));
}

// First free future slot within the next 14 days, or null
function nextSlot(doctor, booked) {
  for (let i = 0; i < 14; i++) {
    const date = addDays(today(), i);
    const free = daySlots(doctor, date, booked).find((s) => !s.booked && !s.past);
    if (free) return { date, time: free.time };
  }
  return null;
}

module.exports = { slotTimes, bookedSet, daySlots, nextSlot };
