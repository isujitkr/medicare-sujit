-- MediCare schema (MySQL 8+). Drops and recreates all tables.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reviews, lab_bookings, lab_tests, order_items, orders, prescription_items,
  prescriptions, appointments, medicines, symptoms, patients, doctors, users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  role ENUM('ADMIN','DOCTOR','PATIENT','PHARMACIST') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  specialization VARCHAR(80) NOT NULL,
  qualifications VARCHAR(255) NOT NULL,
  experience_years INT NOT NULL DEFAULT 0,
  consultation_fee DECIMAL(10,2) NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0,
  bio TEXT,
  timings JSON NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_doctors_specialization (specialization),
  CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT chk_doctors_values CHECK (experience_years >= 0 AND consultation_fee >= 0 AND rating BETWEEN 0 AND 5)
);

CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  age INT,
  gender ENUM('MALE','FEMALE','OTHER'),
  blood_group VARCHAR(3),
  address VARCHAR(255),
  allergies VARCHAR(255),
  emergency_contact VARCHAR(10),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_patients_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Maps a symptom to a specialization, so searching "fever" finds General Physicians
CREATE TABLE symptoms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  specialization VARCHAR(80) NOT NULL
);

CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  slot_time TIME NOT NULL,
  reason TEXT NOT NULL,
  fee DECIMAL(10,2) NOT NULL,
  status ENUM('CONFIRMED','COMPLETED','CANCELLED','NO_SHOW') NOT NULL DEFAULT 'CONFIRMED',
  -- NULL when cancelled. MySQL ignores NULLs in unique keys, so a cancelled slot can be booked again.
  active_flag TINYINT GENERATED ALWAYS AS (IF(status = 'CANCELLED', NULL, 1)) STORED,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  UNIQUE KEY uq_doctor_slot (doctor_id, appointment_date, slot_time, active_flag),
  UNIQUE KEY uq_patient_slot (patient_id, appointment_date, slot_time, active_flag),
  INDEX idx_doctor_date (doctor_id, appointment_date),
  CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_appt_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  expiry_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT chk_medicine_values CHECK (stock >= 0 AND price >= 0)
);

CREATE TABLE prescriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT NOT NULL UNIQUE,
  doctor_id INT NOT NULL,
  patient_id INT NOT NULL,
  notes TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_rx_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  CONSTRAINT fk_rx_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  CONSTRAINT fk_rx_patient FOREIGN KEY (patient_id) REFERENCES patients(id)
);

CREATE TABLE prescription_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT NOT NULL,
  medicine_id INT NOT NULL,
  dose VARCHAR(50) NOT NULL,
  frequency VARCHAR(60) NOT NULL,
  duration INT NOT NULL COMMENT 'days',
  quantity INT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_item_rx FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id),
  CONSTRAINT chk_item_values CHECK (duration >= 1 AND quantity >= 1)
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  prescription_id INT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('PENDING','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_order_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_order_rx FOREIGN KEY (prescription_id) REFERENCES prescriptions(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  medicine_id INT NOT NULL,
  qty INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_oi_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id),
  CONSTRAINT chk_oi_qty CHECK (qty >= 1)
);

CREATE TABLE lab_tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  turnaround_hours INT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE lab_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  lab_test_id INT NOT NULL,
  ordered_by_doctor_id INT NULL,
  booking_date DATE NOT NULL,
  status ENUM('BOOKED','SAMPLE_COLLECTED','REPORT_READY') NOT NULL DEFAULT 'BOOKED',
  report_url VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_lb_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_lb_test FOREIGN KEY (lab_test_id) REFERENCES lab_tests(id),
  CONSTRAINT fk_lb_doctor FOREIGN KEY (ordered_by_doctor_id) REFERENCES doctors(id)
);

CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  patient_id INT NOT NULL,
  rating INT NOT NULL,
  comment VARCHAR(500),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_review_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  CONSTRAINT fk_review_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5)
);
