// Recreates all tables from database/schema.sql and inserts demo data.
// Dates are relative to the day you run it, so dashboards and today's queue always have data.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { db } = require('../src/config/env');
const m = require('../src/models');
const { today, addDays } = require('../src/utils/dates');

const day = (offset) => addDays(today(), offset);
const at = (offset, time = '09:00') => new Date(`${day(offset)}T${time}`);

async function createSchema() {
  const connection = await mysql.createConnection({
    host: db.host, port: db.port, user: db.user, password: db.password, multipleStatements: true, ...db.options,
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${db.name}\``);
  await connection.query(`USE \`${db.name}\``);
  await connection.query(fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'));
  await connection.end();
}

async function addUser(name, email, password, phone, role, daysAgo = 30) {
  return m.User.create({
    name, email, phone, role,
    passwordHash: await bcrypt.hash(password, 10),
    createdAt: at(-daysAgo),
  });
}

async function seed() {
  await createSchema();

  await addUser('Admin User', 'admin@medicare.in', 'admin123', '9876500001', 'ADMIN');
  await addUser('Neha Verma', 'pharma@medicare.in', 'pharma123', '9876500002', 'PHARMACIST');

  // name, email, specialization, qualifications, years, fee, rating, days, start, end
  const doctorRows = [
    ['Dr. Ananya Rao', 'dr.rao@medicare.in', 'Cardiologist', 'MBBS, MD (Cardiology)', 14, 800, 4.9, [1, 2, 3, 4, 5, 6], '10:00', '16:00'],
    ['Dr. Vikram Khan', 'dr.khan@medicare.in', 'Dermatologist', 'MBBS, MD (Dermatology)', 9, 600, 4.7, [1, 2, 3, 4, 5, 6], '11:00', '17:00'],
    ['Dr. Meera Iyer', 'dr.iyer@medicare.in', 'Pediatrician', 'MBBS, DCH', 12, 700, 4.8, [1, 2, 4, 5, 6], '09:00', '14:00'],
    ['Dr. Arjun Nair', 'dr.nair@medicare.in', 'Orthopedic', 'MBBS, MS (Ortho)', 11, 900, 4.6, [1, 3, 4, 5, 6], '10:00', '17:00'],
    ['Dr. Kavya Shah', 'dr.shah@medicare.in', 'General Physician', 'MBBS, DNB', 7, 500, 4.8, [0, 1, 2, 3, 4, 5, 6], '09:00', '18:00'],
    ['Dr. Rohit Das', 'dr.das@medicare.in', 'Neurologist', 'MBBS, DM (Neurology)', 15, 1000, 4.9, [1, 2, 3, 5], '12:00', '18:00'],
  ];
  const doctors = [];
  for (const [i, [name, email, specialization, qualifications, years, fee, rating, days, start, end]] of doctorRows.entries()) {
    const user = await addUser(name, email, 'doctor123', `98765001${String(i).padStart(2, '0')}`, 'DOCTOR');
    doctors.push(
      await m.Doctor.create({
        userId: user.id, specialization, qualifications, rating,
        experienceYears: years,
        consultationFee: fee,
        bio: `${name} is a ${specialization.toLowerCase()} with ${years} years of clinical experience.`,
        timings: { days, start, end, slotMinutes: 30 },
      })
    );
  }

  // name, email, age, gender, blood group, city, allergies, registered days ago
  const patientRows = [
    ['Priya Patel', 'priya@medicare.in', 28, 'FEMALE', 'B+', 'Ahmedabad', 'Penicillin', 20],
    ['Aarav Sharma', 'aarav@medicare.in', 34, 'MALE', 'O+', 'Pune', null, 12],
    ['Rohan Mehta', 'rohan@medicare.in', 51, 'MALE', 'A+', 'Mumbai', 'Dust', 8],
    ['Sneha Reddy', 'sneha@medicare.in', 23, 'FEMALE', 'AB+', 'Hyderabad', null, 3],
    ['Karan Singh', 'karan@medicare.in', 42, 'MALE', 'O-', 'Delhi', 'Sulfa drugs', 1],
  ];
  const patients = [];
  for (const [i, [name, email, age, gender, bloodGroup, address, allergies, daysAgo]] of patientRows.entries()) {
    const user = await addUser(name, email, 'patient123', `98765002${String(i).padStart(2, '0')}`, 'PATIENT', daysAgo);
    patients.push(
      await m.Patient.create({ userId: user.id, age, gender, bloodGroup, address, allergies, emergencyContact: '9876500999' })
    );
  }

  await m.Symptom.bulkCreate(
    Object.entries({
      Cardiologist: ['chest pain', 'blood pressure', 'palpitations', 'heart'],
      Dermatologist: ['rash', 'acne', 'itching', 'hair fall', 'skin'],
      Pediatrician: ['child fever', 'vaccination', 'child'],
      Orthopedic: ['joint pain', 'back pain', 'fracture', 'knee'],
      'General Physician': ['fever', 'cold', 'cough', 'headache', 'stomach ache'],
      Neurologist: ['migraine', 'seizure', 'numbness', 'dizziness'],
    }).flatMap(([specialization, names]) => names.map((name) => ({ name, specialization })))
  );

  // patient, doctor, day offset, time, status, reason
  const appointmentRows = [
    [0, 0, -20, '10:00', 'COMPLETED', 'BP check'],
    [0, 4, -6, '09:30', 'COMPLETED', 'Fever and cold'],
    [1, 1, -5, '11:00', 'COMPLETED', 'Skin rash'],
    [2, 0, -4, '10:30', 'COMPLETED', 'Chest discomfort'],
    [3, 2, -3, '09:00', 'COMPLETED', 'Routine checkup'],
    [4, 3, -3, '10:00', 'NO_SHOW', 'Knee pain'],
    [1, 4, -2, '11:00', 'COMPLETED', 'Headache'],
    [2, 5, -1, '12:00', 'CANCELLED', 'Migraine'],
    [3, 0, -1, '14:00', 'COMPLETED', 'Palpitations'],
    [1, 0, 0, '10:00', 'CONFIRMED', 'Fever'],
    [2, 0, 0, '10:30', 'CONFIRMED', 'BP review'],
    [3, 0, 0, '11:30', 'CONFIRMED', 'Lab report review'],
    [4, 4, 0, '15:00', 'CONFIRMED', 'Cough'],
    [0, 0, 2, '12:00', 'CONFIRMED', 'Follow-up'],
    [4, 1, 3, '13:00', 'CONFIRMED', 'Acne'],
  ];
  const appointments = [];
  for (const [p, d, offset, time, status, reason] of appointmentRows) {
    appointments.push(
      await m.Appointment.create({
        patientId: patients[p].id,
        doctorId: doctors[d].id,
        appointmentDate: day(offset),
        slotTime: `${time}:00`,
        fee: doctors[d].consultationFee,
        status, reason,
        createdAt: at(Math.min(offset - 1, -1)),
      })
    );
  }

  // name, category, price, stock, expiry offset in days
  const medicineRows = [
    ['Paracetamol 650', 'Analgesic', 32, 120, 400],
    ['Cetirizine 10mg', 'Antihistamine', 18, 8, 300],
    ['Azithromycin 250', 'Antibiotic', 145, 0, 250],
    ['Vitamin C 500', 'Supplement', 45, 200, 500],
    ['Omeprazole 20', 'Antacid', 60, 90, 360],
    ['Amoxicillin 500', 'Antibiotic', 110, 75, 280],
    ['Ibuprofen 400', 'Analgesic', 28, 150, 420],
    ['Metformin 500', 'Antidiabetic', 40, 100, 380],
    ['Amlodipine 5', 'Cardiac', 35, 60, 330],
    ['Atorvastatin 10', 'Cardiac', 85, 55, 340],
    ['Pantoprazole 40', 'Antacid', 95, 70, 310],
    ['Vitamin D3 60K', 'Supplement', 120, 40, 450],
    ['ORS Sachet', 'Hydration', 22, 300, 600],
    ['Cough Syrup 100ml', 'Respiratory', 98, 25, 200],
    ['Calamine Lotion', 'Dermatology', 75, 30, 270],
    ['Diclofenac Gel', 'Analgesic', 88, 15, -30],
  ];
  const medicines = [];
  for (const [name, category, price, stock, expiry] of medicineRows) {
    medicines.push(
      await m.Medicine.create({ name, category, price, stock, expiryDate: day(expiry), description: `${category} - ${name}` })
    );
  }

  // appointment index, advice, [medicine index, dose, frequency, days, quantity]
  const rxRows = [
    [1, 'Drink warm water. Review after 3 days if fever persists.', [[0, '1 tab', 'Twice daily', 3, 6], [1, '1 tab', 'Once at night', 5, 5], [3, '1 tab', 'Once daily', 10, 10]]],
    [2, 'Avoid scratching the area.', [[14, 'Apply thinly', 'Twice daily', 7, 1], [1, '1 tab', 'Once at night', 7, 7]]],
    [3, 'Reduce salt. Walk 30 minutes daily.', [[8, '1 tab', 'Once daily', 30, 30], [9, '1 tab', 'Once at night', 30, 30]]],
    [8, 'Avoid caffeine for a week.', [[8, '1 tab', 'Once daily', 15, 15], [3, '1 tab', 'Once daily', 15, 15]]],
  ];
  const prescriptions = [];
  for (const [index, notes, items] of rxRows) {
    const a = appointments[index];
    const createdAt = new Date(`${a.appointmentDate}T${a.slotTime}`);
    const rx = await m.Prescription.create({ appointmentId: a.id, doctorId: a.doctorId, patientId: a.patientId, notes, createdAt });
    await m.PrescriptionItem.bulkCreate(
      items.map(([med, dose, frequency, duration, quantity]) => ({
        prescriptionId: rx.id, medicineId: medicines[med].id, dose, frequency, duration, quantity,
      }))
    );
    prescriptions.push(rx);
  }

  // patient, prescription, day offset, status, [medicine index, qty]
  const orderRows = [
    [0, prescriptions[0], -5, 'DELIVERED', [[0, 6], [3, 10]]],
    [2, prescriptions[2], -4, 'DELIVERED', [[8, 5], [9, 5]]],
    [1, null, -1, 'PENDING', [[6, 2], [12, 4]]],
  ];
  for (const [p, rx, offset, status, items] of orderRows) {
    const lines = items.map(([med, qty]) => ({ medicineId: medicines[med].id, qty, price: medicines[med].price }));
    const order = await m.Order.create({
      patientId: patients[p].id,
      prescriptionId: rx?.id || null,
      status,
      totalAmount: lines.reduce((sum, l) => sum + l.qty * l.price, 0),
      createdAt: at(offset),
    });
    await m.OrderItem.bulkCreate(lines.map((l) => ({ ...l, orderId: order.id })));
  }

  const tests = [];
  for (const [name, description, price, turnaroundHours] of [
    ['CBC', 'Complete blood count', 350, 12],
    ['Lipid Profile', 'Cholesterol and triglycerides', 600, 24],
    ['HbA1c', 'Average blood sugar over 3 months', 450, 24],
    ['LFT', 'Liver function test', 700, 24],
    ['Thyroid Profile', 'T3, T4 and TSH', 550, 36],
    ['Vitamin D', '25-hydroxy vitamin D', 900, 48],
  ]) {
    tests.push(await m.LabTest.create({ name, description, price, turnaroundHours }));
  }

  await m.LabBooking.bulkCreate([
    { patientId: patients[0].id, labTestId: tests[0].id, bookingDate: day(-5), status: 'REPORT_READY' },
    { patientId: patients[0].id, labTestId: tests[1].id, bookingDate: day(-1), status: 'SAMPLE_COLLECTED', orderedByDoctorId: doctors[0].id },
    { patientId: patients[2].id, labTestId: tests[2].id, bookingDate: day(0), status: 'BOOKED', orderedByDoctorId: doctors[0].id },
    { patientId: patients[3].id, labTestId: tests[4].id, bookingDate: day(1), status: 'BOOKED' },
  ]);

  const comments = ['Explained everything patiently.', 'Very helpful consultation.', 'Short waiting time and clear advice.'];
  await m.Review.bulkCreate(
    doctors.flatMap((doctor, d) =>
      // Dr. Das has no reviews, to show the "No reviews yet" state
      d === 5 ? [] : comments.slice(0, 2 + (d % 2)).map((comment, i) => ({
        doctorId: doctor.id,
        patientId: patients[(d + i) % patients.length].id,
        rating: i === 1 ? 4 : 5,
        comment,
      }))
    )
  );

  console.log(`Seeded database "${db.name}"`);
}

seed()
  .then(() => m.sequelize.close())
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
