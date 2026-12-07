const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const PDFDocument = require('pdfkit');
const { LabTest, LabBooking, Appointment, Patient } = require('../models');
const ApiError = require('../utils/ApiError');
const { patientInclude, doctorInclude } = require('../utils/scope');
const { listPage, like } = require('../utils/query');
const { today } = require('../utils/dates');
const { uploadDir } = require('../middleware/upload');

const include = [patientInclude, LabTest, { ...doctorInclude, as: 'orderedBy' }];
const NEXT_STATUS = { BOOKED: 'SAMPLE_COLLECTED', SAMPLE_COLLECTED: 'REPORT_READY' };

async function tests(req, res) {
  const where = req.query.q ? { name: like(req.query.q) } : {};
  res.json(await listPage(LabTest, req.query, { where, order: [['name', 'ASC']] }));
}

// Patient: own bookings. Doctor: tests they ordered. Admin: all.
const scope = (user) => {
  if (user.role === 'PATIENT') return { patientId: user.patient.id };
  if (user.role === 'DOCTOR') return { orderedByDoctorId: user.doctor.id };
  return {};
};

async function list(req, res) {
  const { q, status } = req.query;
  const and = [scope(req.user)];
  if (status) and.push({ status });
  if (q) and.push({ [Op.or]: [{ '$patient.user.name$': like(q) }, { '$lab_test.name$': like(q) }] });
  res.json(await listPage(LabBooking, req.query, { where: { [Op.and]: and }, include, order: [['bookingDate', 'DESC'], ['id', 'DESC']] }));
}

async function book(req, res) {
  const { labTestId, bookingDate, appointmentId } = req.body;
  const { user } = req;
  if (bookingDate < today()) throw new ApiError(400, 'Booking date cannot be in the past');
  if (!(await LabTest.findByPk(labTestId))) throw new ApiError(404, 'Lab test not found');

  let { patientId } = req.body;
  let orderedByDoctorId = null;
  if (user.role === 'PATIENT') patientId = user.patient.id;
  if (user.role === 'DOCTOR') {
    // A doctor orders a test from one of their own visits
    const appointment = await Appointment.findByPk(appointmentId || 0);
    if (!appointment || appointment.doctorId !== user.doctor.id) {
      throw new ApiError(403, 'You can only order tests for your own patients');
    }
    patientId = appointment.patientId;
    orderedByDoctorId = user.doctor.id;
  }
  if (!(await Patient.findByPk(patientId || 0))) throw new ApiError(404, 'Patient not found');

  res.status(201).json(await LabBooking.create({ patientId, labTestId, bookingDate, orderedByDoctorId }));
}

async function find(id) {
  const booking = await LabBooking.findByPk(id, { include });
  if (!booking) throw new ApiError(404, 'Booking not found');
  return booking;
}

// Admin moves status forward. A report file may be attached with REPORT_READY.
async function advance(req, res) {
  try {
    const booking = await find(req.params.id);
    const next = NEXT_STATUS[booking.status];
    if (!next) throw new ApiError(409, 'Report is already ready');
    if (req.file && next !== 'REPORT_READY') throw new ApiError(400, 'Upload the report only after the sample is collected');

    const update = { status: next };
    if (next === 'REPORT_READY') update.reportUrl = req.file ? req.file.filename : null;
    res.json(await booking.update(update));
  } catch (err) {
    if (req.file) fs.rmSync(req.file.path, { force: true });
    throw err;
  }
}

// Sends the uploaded file, or a generated sample PDF
async function report(req, res) {
  const booking = await find(req.params.id);
  const { user } = req;
  const mine = Object.entries(scope(user)).every(([key, value]) => booking[key] === value);
  if (!mine) throw new ApiError(403, 'You can only access your own reports');
  if (booking.status !== 'REPORT_READY') throw new ApiError(400, 'Report is not ready yet');

  if (booking.reportUrl) {
    const file = path.join(uploadDir, path.basename(booking.reportUrl));
    if (!fs.existsSync(file)) throw new ApiError(404, 'Report file is missing');
    return res.download(file, `report-${booking.id}${path.extname(file)}`);
  }

  res.attachment(`report-${booking.id}.pdf`);
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);
  doc.fontSize(20).text('MediCare - Laboratory Report').moveDown();
  doc.fontSize(12);
  doc.text(`Booking ID: LAB-${booking.id}`);
  doc.text(`Patient: ${booking.patient.user.name}`);
  doc.text(`Test: ${booking.lab_test.name}`);
  doc.text(`Sample date: ${booking.bookingDate}`).moveDown();
  doc.text('This is a sample (dummy) report generated for demonstration.');
  doc.end();
}

module.exports = { tests, list, book, advance, report };
