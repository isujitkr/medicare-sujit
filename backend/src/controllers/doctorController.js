const { Op, col } = require('sequelize');
const { Doctor, User, Patient, Review, Symptom } = require('../models');
const { bookedSet, daySlots, nextSlot } = require('../services/slotService');
const ApiError = require('../utils/ApiError');
const { paging, paged, like } = require('../utils/query');
const { today, addDays, isPast } = require('../utils/dates');

const SORTS = {
  rating: [['rating', 'DESC']],
  fees: [['consultationFee', 'ASC']],
  experience: [['experienceYears', 'DESC']],
  name: [[col('user.name'), 'ASC']],
};

const publicInclude = { model: User, attributes: ['name', 'isActive'], where: { isActive: true } };

async function withNextSlot(doctors) {
  const booked = await bookedSet(doctors.map((d) => d.id), today(), addDays(today(), 13));
  return doctors.map((d) => ({ ...d.toJSON(), nextSlot: nextSlot(d, booked) }));
}

// Name / specialization / symptom search, filters, sort, pagination
async function list(req, res) {
  const { q, specialization, minExperience, minRating, minFee, maxFee, availability, sort } = req.query;

  const where = { isAvailable: true }; // R9
  if (specialization) where.specialization = specialization;
  if (minExperience) where.experienceYears = { [Op.gte]: Number(minExperience) };
  if (minRating) where.rating = { [Op.gte]: Number(minRating) };
  if (minFee || maxFee) {
    where.consultationFee = { [Op.between]: [Number(minFee) || 0, Number(maxFee) || 1000000] };
  }
  if (q) {
    const symptoms = await Symptom.findAll({ where: { name: like(q) } });
    where[Op.or] = [
      { '$user.name$': like(q) },
      { specialization: like(q) },
      { specialization: symptoms.map((s) => s.specialization) },
    ];
  }

  const options = { where, include: publicInclude, order: [...(SORTS[sort] || SORTS.rating), ['id', 'ASC']] };
  const p = paging(req.query);

  // "Available today / tomorrow" depends on free slots, so filter first, then paginate
  if (availability === 'today' || availability === 'tomorrow') {
    const date = availability === 'today' ? today() : addDays(today(), 1);
    const doctors = await Doctor.findAll(options);
    const booked = await bookedSet(doctors.map((d) => d.id), date, date);
    const free = doctors.filter((d) => daySlots(d, date, booked).some((s) => !s.booked && !s.past));
    const rows = await withNextSlot(free.slice(p.offset, p.offset + p.limit));
    return res.json(paged(rows, free.length, p));
  }

  const { rows, count } = await Doctor.findAndCountAll({ ...options, limit: p.limit, offset: p.offset, subQuery: false });
  res.json(paged(await withNextSlot(rows), count, p));
}

async function specializations(req, res) {
  const rows = await Doctor.findAll({
    where: { isAvailable: true },
    include: { ...publicInclude, attributes: [] },
    attributes: ['specialization'],
    group: ['specialization'],
    order: [['specialization', 'ASC']],
  });
  res.json(rows.map((r) => r.specialization));
}

// Deactivated doctors are invisible (R9)
async function findActive(id) {
  const doctor = await Doctor.findOne({ where: { id, isAvailable: true }, include: publicInclude });
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  return doctor;
}

async function profile(req, res) {
  const doctor = await findActive(req.params.id);
  const reviews = await Review.findAll({
    where: { doctorId: doctor.id },
    include: { model: Patient, attributes: ['id'], include: { model: User, attributes: ['name'] } },
    order: [['createdAt', 'DESC']],
    limit: 10,
  });
  const [withSlot] = await withNextSlot([doctor]);
  res.json({ ...withSlot, reviews });
}

async function slots(req, res) {
  const doctor = await findActive(req.params.id);
  const { date } = req.query;
  const booked = await bookedSet([doctor.id], date, date);
  res.json(daySlots(doctor, date, booked));
}

// Status of every day in a month, for the booking calendar
async function calendar(req, res) {
  const doctor = await findActive(req.params.id);
  const [year, month] = req.query.month.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const date = (day) => `${req.query.month}-${String(day).padStart(2, '0')}`;
  const booked = await bookedSet([doctor.id], date(1), date(lastDay));

  const days = Array.from({ length: lastDay }, (_, i) => {
    const d = date(i + 1);
    const all = daySlots(doctor, d, booked);
    let status = 'available';
    if (isPast(d, '23:59')) status = 'past';
    else if (!all.length) status = 'off';
    else if (!all.some((s) => !s.booked && !s.past)) status = 'full';
    return { date: d, status };
  });
  res.json(days);
}

module.exports = { list, specializations, profile, slots, calendar };
