const { Op, fn, col, literal } = require('sequelize');
const {
  User, Doctor, Patient, Appointment, Prescription, PrescriptionItem, Medicine, Order, LabBooking, LabTest,
} = require('../models');
const { patientInclude, doctorInclude } = require('../utils/scope');
const { today, addDays, toDateString } = require('../utils/dates');
const { view, LOW_STOCK } = require('./medicineController');

const startOfDay = (date) => new Date(`${date}T00:00`);
const monthStart = () => startOfDay(`${today().slice(0, 8)}01`);
const lastSevenDays = () => Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
const withBoth = [patientInclude, doctorInclude];

async function patient(req, res) {
  const patientId = req.user.patient.id;
  const upcomingWhere = { patientId, status: 'CONFIRMED', appointmentDate: { [Op.gte]: today() } };

  const [upcoming, nextAppointments, prescriptions, reportsReady, spend, recentVisits, pendingOrders] = await Promise.all([
    Appointment.count({ where: upcomingWhere }),
    Appointment.findAll({ where: upcomingWhere, include: doctorInclude, order: [['appointmentDate', 'ASC'], ['slotTime', 'ASC']] }),
    Prescription.findAll({ where: { patientId }, include: { model: PrescriptionItem, as: 'items' } }),
    LabBooking.findAll({ where: { patientId, status: 'REPORT_READY' }, include: LabTest }),
    Order.sum('totalAmount', { where: { patientId, status: { [Op.ne]: 'CANCELLED' }, createdAt: { [Op.gte]: monthStart() } } }),
    Appointment.findAll({
      where: { patientId, [Op.or]: [{ appointmentDate: { [Op.lte]: today() } }, { status: { [Op.ne]: 'CONFIRMED' } }] },
      include: doctorInclude,
      order: [['appointmentDate', 'DESC'], ['slotTime', 'DESC']],
      limit: 5,
    }),
    Order.count({ where: { patientId, status: 'PENDING' } }),
  ]);

  // A prescription is active while its longest medicine course is running
  const activePrescriptions = prescriptions.filter((rx) => {
    const days = Math.max(0, ...rx.items.map((i) => i.duration));
    return addDays(toDateString(rx.createdAt), days) >= today();
  }).length;

  const soon = nextAppointments.filter((a) => a.appointmentDate <= addDays(today(), 1)).length;

  // Past visits and ready lab reports in one list, newest first
  const history = [
    ...recentVisits.map((a) => ({
      key: `visit-${a.id}`, link: `/appointments/${a.id}`, date: a.appointmentDate,
      doctor: a.doctor.user.name, reason: a.reason, status: a.status,
    })),
    ...reportsReady.map((b) => ({
      key: `lab-${b.id}`, link: '/lab-tests', date: b.bookingDate,
      doctor: '-', reason: b.lab_test.name, status: 'REPORT_READY',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  res.json({
    upcoming,
    activePrescriptions,
    labReportsReady: reportsReady.length,
    medicineSpend: Number(spend) || 0,
    notifications: soon + reportsReady.length + pendingOrders,
    nextAppointment: nextAppointments[0] || null,
    recentVisits: history,
  });
}

async function doctor(req, res) {
  const doctorId = req.user.doctor.id;
  const [queue, totalPatients] = await Promise.all([
    Appointment.findAll({
      where: { doctorId, appointmentDate: today(), status: { [Op.ne]: 'CANCELLED' } },
      include: [patientInclude, { model: Prescription, attributes: ['id'] }],
      order: [['slotTime', 'ASC']],
    }),
    Appointment.count({ where: { doctorId, status: { [Op.ne]: 'CANCELLED' } }, distinct: true, col: 'patient_id' }),
  ]);
  res.json({
    todayTotal: queue.length,
    pending: queue.filter((a) => a.status === 'CONFIRMED').length,
    completed: queue.filter((a) => a.status === 'COMPLETED').length,
    totalPatients,
    queue,
  });
}

async function pharmacist(req, res) {
  const active = { isActive: true };
  const [total, low, expired, outOfStock, pendingOrders] = await Promise.all([
    Medicine.count({ where: active }),
    Medicine.findAll({ where: { ...active, stock: { [Op.lt]: LOW_STOCK } }, order: [['stock', 'ASC']] }),
    Medicine.findAll({ where: { ...active, expiryDate: { [Op.lt]: today() } } }),
    Medicine.count({ where: { ...active, stock: 0 } }),
    Order.count({ where: { status: 'PENDING' } }),
  ]);
  res.json({ total, outOfStock, pendingOrders, lowStock: low.map(view), expired: expired.map(view) });
}

// Revenue = completed consultation fees + medicine orders that were not cancelled
async function revenueByDay(from) {
  const [fees, orders] = await Promise.all([
    Appointment.findAll({ where: { status: 'COMPLETED', appointmentDate: { [Op.gte]: from } }, attributes: ['appointmentDate', 'fee'] }),
    Order.findAll({ where: { status: { [Op.ne]: 'CANCELLED' }, createdAt: { [Op.gte]: startOfDay(from) } }, attributes: ['createdAt', 'totalAmount'] }),
  ]);
  const totals = {};
  const add = (date, amount) => (totals[date] = (totals[date] || 0) + amount);
  fees.forEach((a) => add(a.appointmentDate, a.fee));
  orders.forEach((o) => add(toDateString(o.createdAt), o.totalAmount));
  return totals;
}

async function admin(req, res) {
  const days = lastSevenDays();
  const month = `${today().slice(0, 8)}01`;
  const notCancelled = { status: { [Op.ne]: 'CANCELLED' } };

  const [totalPatients, totalDoctors, departments, totalAppointments, todayAppointments, perDay, byDepartment,
    monthRevenue, weekRevenue, latest, stock, expired, registrations] = await Promise.all([
    Patient.count(),
    Doctor.count({ where: { isAvailable: true } }),
    Doctor.count({ where: { isAvailable: true }, distinct: true, col: 'specialization' }),
    Appointment.count(),
    Appointment.count({ where: { ...notCancelled, appointmentDate: today() } }),
    Appointment.findAll({
      where: { ...notCancelled, appointmentDate: { [Op.between]: [days[0], days[6]] } },
      attributes: ['appointmentDate', [fn('COUNT', col('id')), 'count']],
      group: ['appointmentDate'],
      raw: true,
    }),
    Appointment.findAll({
      where: notCancelled,
      include: { model: Doctor, attributes: [] },
      attributes: [[col('doctor.specialization'), 'department'], [literal('COUNT(DISTINCT patient_id)'), 'count']],
      group: [col('doctor.specialization')],
      raw: true,
    }),
    revenueByDay(month),
    revenueByDay(days[0]),
    Appointment.findAll({ include: withBoth, order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 5 }),
    Medicine.findAll({ where: { isActive: true, stock: { [Op.lt]: LOW_STOCK } }, order: [['stock', 'ASC']] }),
    Medicine.findAll({ where: { isActive: true, expiryDate: { [Op.lt]: today() } } }),
    User.findAll({ attributes: ['id', 'name', 'email', 'role', 'createdAt'], order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 5 }),
  ]);

  res.json({
    totalPatients,
    totalDoctors,
    departments,
    totalAppointments,
    todayAppointments,
    revenueThisMonth: Object.values(monthRevenue).reduce((a, b) => a + b, 0),
    appointmentsByDay: days.map((date) => ({ date, count: Number(perDay.find((r) => r.appointmentDate === date)?.count || 0) })),
    revenueByDay: days.map((date) => ({ date, amount: weekRevenue[date] || 0 })),
    patientsByDepartment: byDepartment.map((r) => ({ department: r.department, count: Number(r.count) })),
    latestAppointments: latest,
    lowStock: stock.map(view),
    expired: expired.map(view),
    recentRegistrations: registrations,
  });
}

module.exports = { patient, doctor, pharmacist, admin };
