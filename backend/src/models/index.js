// Table definitions live in database/schema.sql. These models mirror them.
const { DataTypes: T } = require('sequelize');
const sequelize = require('../config/db');

const money = (field) => ({
  type: T.DECIMAL(10, 2),
  allowNull: false,
  get() {
    return Number(this.getDataValue(field));
  },
});

const User = sequelize.define('user', {
  name: T.STRING,
  email: T.STRING,
  passwordHash: T.STRING,
  phone: T.STRING,
  role: T.ENUM('ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACIST'),
  isActive: { type: T.BOOLEAN, defaultValue: true },
});

const Doctor = sequelize.define('doctor', {
  userId: T.INTEGER,
  specialization: T.STRING,
  qualifications: T.STRING,
  experienceYears: T.INTEGER,
  consultationFee: money('consultationFee'),
  rating: {
    type: T.DECIMAL(2, 1),
    defaultValue: 0,
    get() {
      return Number(this.getDataValue('rating'));
    },
  },
  bio: T.TEXT,
  timings: T.JSON, // { days: [0-6, Sunday = 0], start: "10:00", end: "16:00", slotMinutes: 30 }
  isAvailable: { type: T.BOOLEAN, defaultValue: true },
});

const Patient = sequelize.define('patient', {
  userId: T.INTEGER,
  age: T.INTEGER,
  gender: T.ENUM('MALE', 'FEMALE', 'OTHER'),
  bloodGroup: T.STRING,
  address: T.STRING,
  allergies: T.STRING,
  emergencyContact: T.STRING,
});

const Symptom = sequelize.define('symptom', { name: T.STRING, specialization: T.STRING }, { timestamps: false });

const Appointment = sequelize.define('appointment', {
  patientId: T.INTEGER,
  doctorId: T.INTEGER,
  appointmentDate: T.DATEONLY,
  slotTime: T.TIME,
  reason: T.TEXT,
  fee: money('fee'),
  status: { type: T.ENUM('CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'), defaultValue: 'CONFIRMED' },
});

const Medicine = sequelize.define('medicine', {
  name: T.STRING,
  category: T.STRING,
  description: T.STRING,
  price: money('price'),
  stock: T.INTEGER,
  expiryDate: T.DATEONLY,
  isActive: { type: T.BOOLEAN, defaultValue: true },
});

const Prescription = sequelize.define('prescription', {
  appointmentId: T.INTEGER,
  doctorId: T.INTEGER,
  patientId: T.INTEGER,
  notes: T.TEXT,
});

const PrescriptionItem = sequelize.define('prescription_item', {
  prescriptionId: T.INTEGER,
  medicineId: T.INTEGER,
  dose: T.STRING,
  frequency: T.STRING,
  duration: T.INTEGER,
  quantity: T.INTEGER,
});

const Order = sequelize.define('order', {
  patientId: T.INTEGER,
  prescriptionId: T.INTEGER,
  totalAmount: money('totalAmount'),
  status: { type: T.ENUM('PENDING', 'DELIVERED', 'CANCELLED'), defaultValue: 'PENDING' },
});

const OrderItem = sequelize.define('order_item', {
  orderId: T.INTEGER,
  medicineId: T.INTEGER,
  qty: T.INTEGER,
  price: money('price'),
});

const LabTest = sequelize.define('lab_test', {
  name: T.STRING,
  description: T.STRING,
  price: money('price'),
  turnaroundHours: T.INTEGER,
});

const LabBooking = sequelize.define('lab_booking', {
  patientId: T.INTEGER,
  labTestId: T.INTEGER,
  orderedByDoctorId: T.INTEGER,
  bookingDate: T.DATEONLY,
  status: { type: T.ENUM('BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY'), defaultValue: 'BOOKED' },
  reportUrl: T.STRING,
});

const Review = sequelize.define('review', {
  doctorId: T.INTEGER,
  patientId: T.INTEGER,
  rating: T.INTEGER,
  comment: T.STRING,
});

// Associations
User.hasOne(Doctor);
Doctor.belongsTo(User);
User.hasOne(Patient);
Patient.belongsTo(User);

Patient.hasMany(Appointment);
Appointment.belongsTo(Patient);
Doctor.hasMany(Appointment);
Appointment.belongsTo(Doctor);

Appointment.hasOne(Prescription);
Prescription.belongsTo(Appointment);
Prescription.belongsTo(Doctor);
Prescription.belongsTo(Patient);
Prescription.hasMany(PrescriptionItem, { as: 'items' });
PrescriptionItem.belongsTo(Medicine);

Order.belongsTo(Patient);
Order.hasMany(OrderItem, { as: 'items' });
OrderItem.belongsTo(Medicine);

LabBooking.belongsTo(Patient);
LabBooking.belongsTo(LabTest);
LabBooking.belongsTo(Doctor, { as: 'orderedBy', foreignKey: 'orderedByDoctorId' });

Doctor.hasMany(Review);
Review.belongsTo(Patient);

module.exports = {
  sequelize, User, Doctor, Patient, Symptom, Appointment, Medicine, Prescription,
  PrescriptionItem, Order, OrderItem, LabTest, LabBooking, Review,
};
