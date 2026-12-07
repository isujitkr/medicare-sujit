-- Demo data only. Run schema.sql first, then:  mysql -u root -p medicare < database/seed.sql
-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: medicare
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.5

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` (`id`, `patient_id`, `doctor_id`, `appointment_date`, `slot_time`, `reason`, `fee`, `status`, `created_at`, `updated_at`) VALUES (1,1,1,'2026-11-15','10:00:00','BP check',800.00,'COMPLETED','2026-11-14 09:00:00','2026-12-05 22:43:36'),(2,1,5,'2026-11-29','09:30:00','Fever and cold',500.00,'COMPLETED','2026-11-28 09:00:00','2026-12-05 22:43:36'),(3,2,2,'2026-11-30','11:00:00','Skin rash',600.00,'COMPLETED','2026-11-29 09:00:00','2026-12-05 22:43:36'),(4,3,1,'2026-12-01','10:30:00','Chest discomfort',800.00,'COMPLETED','2026-11-30 09:00:00','2026-12-05 22:43:36'),(5,4,3,'2026-12-02','09:00:00','Routine checkup',700.00,'COMPLETED','2026-12-01 09:00:00','2026-12-05 22:43:36'),(6,5,4,'2026-12-02','10:00:00','Knee pain',900.00,'NO_SHOW','2026-12-01 09:00:00','2026-12-05 22:43:36'),(7,2,5,'2026-12-03','11:00:00','Headache',500.00,'COMPLETED','2026-12-02 09:00:00','2026-12-05 22:43:36'),(8,3,6,'2026-12-04','12:00:00','Migraine',1000.00,'CANCELLED','2026-12-03 09:00:00','2026-12-05 22:43:36'),(9,4,1,'2026-12-04','14:00:00','Palpitations',800.00,'COMPLETED','2026-12-03 09:00:00','2026-12-05 22:43:36'),(10,2,1,'2026-12-05','10:00:00','Fever',800.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36'),(11,3,1,'2026-12-05','10:30:00','BP review',800.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36'),(12,4,1,'2026-12-05','11:30:00','Lab report review',800.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36'),(13,5,5,'2026-12-05','15:00:00','Cough',500.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36'),(14,1,1,'2026-12-07','12:00:00','Follow-up',800.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36'),(15,5,2,'2026-12-08','13:00:00','Acne',600.00,'CONFIRMED','2026-12-04 09:00:00','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `doctors`
--

LOCK TABLES `doctors` WRITE;
/*!40000 ALTER TABLE `doctors` DISABLE KEYS */;
INSERT INTO `doctors` (`id`, `user_id`, `specialization`, `qualifications`, `experience_years`, `consultation_fee`, `rating`, `bio`, `timings`, `is_available`, `created_at`, `updated_at`) VALUES (1,3,'Cardiologist','MBBS, MD (Cardiology)',14,800.00,4.9,'Dr. Ananya Rao is a cardiologist with 14 years of clinical experience.','{\"end\": \"16:00\", \"days\": [1, 2, 3, 4, 5, 6], \"start\": \"10:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35'),(2,4,'Dermatologist','MBBS, MD (Dermatology)',9,600.00,4.7,'Dr. Vikram Khan is a dermatologist with 9 years of clinical experience.','{\"end\": \"17:00\", \"days\": [1, 2, 3, 4, 5, 6], \"start\": \"11:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35'),(3,5,'Pediatrician','MBBS, DCH',12,700.00,4.8,'Dr. Meera Iyer is a pediatrician with 12 years of clinical experience.','{\"end\": \"14:00\", \"days\": [1, 2, 4, 5, 6], \"start\": \"09:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35'),(4,6,'Orthopedic','MBBS, MS (Ortho)',11,900.00,4.6,'Dr. Arjun Nair is a orthopedic with 11 years of clinical experience.','{\"end\": \"17:00\", \"days\": [1, 3, 4, 5, 6], \"start\": \"10:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35'),(5,7,'General Physician','MBBS, DNB',7,500.00,4.8,'Dr. Kavya Shah is a general physician with 7 years of clinical experience.','{\"end\": \"18:00\", \"days\": [0, 1, 2, 3, 4, 5, 6], \"start\": \"09:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35'),(6,8,'Neurologist','MBBS, DM (Neurology)',15,1000.00,4.9,'Dr. Rohit Das is a neurologist with 15 years of clinical experience.','{\"end\": \"18:00\", \"days\": [1, 2, 3, 5], \"start\": \"12:00\", \"slotMinutes\": 30}',1,'2026-12-05 22:43:35','2026-12-05 22:43:35');
/*!40000 ALTER TABLE `doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `lab_bookings`
--

LOCK TABLES `lab_bookings` WRITE;
/*!40000 ALTER TABLE `lab_bookings` DISABLE KEYS */;
INSERT INTO `lab_bookings` (`id`, `patient_id`, `lab_test_id`, `ordered_by_doctor_id`, `booking_date`, `status`, `report_url`, `created_at`, `updated_at`) VALUES (1,1,1,NULL,'2026-11-30','REPORT_READY',NULL,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,1,2,1,'2026-12-04','SAMPLE_COLLECTED',NULL,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,3,3,1,'2026-12-05','BOOKED',NULL,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,4,5,NULL,'2026-12-06','BOOKED',NULL,'2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `lab_bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `lab_tests`
--

LOCK TABLES `lab_tests` WRITE;
/*!40000 ALTER TABLE `lab_tests` DISABLE KEYS */;
INSERT INTO `lab_tests` (`id`, `name`, `description`, `price`, `turnaround_hours`, `created_at`, `updated_at`) VALUES (1,'CBC','Complete blood count',350.00,12,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,'Lipid Profile','Cholesterol and triglycerides',600.00,24,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,'HbA1c','Average blood sugar over 3 months',450.00,24,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,'LFT','Liver function test',700.00,24,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,'Thyroid Profile','T3, T4 and TSH',550.00,36,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(6,'Vitamin D','25-hydroxy vitamin D',900.00,48,'2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `lab_tests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `medicines`
--

LOCK TABLES `medicines` WRITE;
/*!40000 ALTER TABLE `medicines` DISABLE KEYS */;
INSERT INTO `medicines` (`id`, `name`, `category`, `description`, `price`, `stock`, `expiry_date`, `is_active`, `created_at`, `updated_at`) VALUES (1,'Paracetamol 650','Analgesic','Analgesic - Paracetamol 650',32.00,120,'2028-01-09',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,'Cetirizine 10mg','Antihistamine','Antihistamine - Cetirizine 10mg',18.00,8,'2027-10-01',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,'Azithromycin 250','Antibiotic','Antibiotic - Azithromycin 250',145.00,0,'2027-08-12',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,'Vitamin C 500','Supplement','Supplement - Vitamin C 500',45.00,200,'2028-04-18',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,'Omeprazole 20','Antacid','Antacid - Omeprazole 20',60.00,90,'2027-11-30',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(6,'Amoxicillin 500','Antibiotic','Antibiotic - Amoxicillin 500',110.00,75,'2027-09-11',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(7,'Ibuprofen 400','Analgesic','Analgesic - Ibuprofen 400',28.00,150,'2028-01-29',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(8,'Metformin 500','Antidiabetic','Antidiabetic - Metformin 500',40.00,100,'2027-12-20',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(9,'Amlodipine 5','Cardiac','Cardiac - Amlodipine 5',35.00,60,'2027-10-31',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(10,'Atorvastatin 10','Cardiac','Cardiac - Atorvastatin 10',85.00,55,'2027-11-10',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(11,'Pantoprazole 40','Antacid','Antacid - Pantoprazole 40',95.00,70,'2027-10-11',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(12,'Vitamin D3 60K','Supplement','Supplement - Vitamin D3 60K',120.00,40,'2028-02-28',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(13,'ORS Sachet','Hydration','Hydration - ORS Sachet',22.00,300,'2028-07-27',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(14,'Cough Syrup 100ml','Respiratory','Respiratory - Cough Syrup 100ml',98.00,25,'2027-06-23',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(15,'Calamine Lotion','Dermatology','Dermatology - Calamine Lotion',75.00,30,'2027-09-01',1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(16,'Diclofenac Gel','Analgesic','Analgesic - Diclofenac Gel',88.00,15,'2026-11-05',1,'2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `medicines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` (`id`, `order_id`, `medicine_id`, `qty`, `price`, `created_at`, `updated_at`) VALUES (1,1,1,6,32.00,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,1,4,10,45.00,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,2,9,5,35.00,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,2,10,5,85.00,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,3,7,2,28.00,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(6,3,13,4,22.00,'2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` (`id`, `patient_id`, `prescription_id`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES (1,1,1,642.00,'DELIVERED','2026-11-30 09:00:00','2026-12-05 22:43:36'),(2,3,3,600.00,'DELIVERED','2026-12-01 09:00:00','2026-12-05 22:43:36'),(3,2,NULL,144.00,'PENDING','2026-12-04 09:00:00','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `patients`
--

LOCK TABLES `patients` WRITE;
/*!40000 ALTER TABLE `patients` DISABLE KEYS */;
INSERT INTO `patients` (`id`, `user_id`, `age`, `gender`, `blood_group`, `address`, `allergies`, `emergency_contact`, `created_at`, `updated_at`) VALUES (1,9,28,'FEMALE','B+','Ahmedabad','Penicillin','9876500999','2026-12-05 22:43:35','2026-12-05 22:43:35'),(2,10,34,'MALE','O+','Pune',NULL,'9876500999','2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,11,51,'MALE','A+','Mumbai','Dust','9876500999','2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,12,23,'FEMALE','AB+','Hyderabad',NULL,'9876500999','2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,13,42,'MALE','O-','Delhi','Sulfa drugs','9876500999','2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `patients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `prescription_items`
--

LOCK TABLES `prescription_items` WRITE;
/*!40000 ALTER TABLE `prescription_items` DISABLE KEYS */;
INSERT INTO `prescription_items` (`id`, `prescription_id`, `medicine_id`, `dose`, `frequency`, `duration`, `quantity`, `created_at`, `updated_at`) VALUES (1,1,1,'1 tab','Twice daily',3,6,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,1,2,'1 tab','Once at night',5,5,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,1,4,'1 tab','Once daily',10,10,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,2,15,'Apply thinly','Twice daily',7,1,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,2,2,'1 tab','Once at night',7,7,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(6,3,9,'1 tab','Once daily',30,30,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(7,3,10,'1 tab','Once at night',30,30,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(8,4,9,'1 tab','Once daily',15,15,'2026-12-05 22:43:36','2026-12-05 22:43:36'),(9,4,4,'1 tab','Once daily',15,15,'2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `prescription_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `prescriptions`
--

LOCK TABLES `prescriptions` WRITE;
/*!40000 ALTER TABLE `prescriptions` DISABLE KEYS */;
INSERT INTO `prescriptions` (`id`, `appointment_id`, `doctor_id`, `patient_id`, `notes`, `created_at`, `updated_at`) VALUES (1,2,5,1,'Drink warm water. Review after 3 days if fever persists.','2026-11-29 09:30:00','2026-12-05 22:43:36'),(2,3,2,2,'Avoid scratching the area.','2026-11-30 11:00:00','2026-12-05 22:43:36'),(3,4,1,3,'Reduce salt. Walk 30 minutes daily.','2026-12-01 10:30:00','2026-12-05 22:43:36'),(4,9,1,4,'Avoid caffeine for a week.','2026-12-04 14:00:00','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `prescriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` (`id`, `doctor_id`, `patient_id`, `rating`, `comment`, `created_at`, `updated_at`) VALUES (1,1,1,5,'Explained everything patiently.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(2,1,2,4,'Very helpful consultation.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(3,2,2,5,'Explained everything patiently.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(4,2,3,4,'Very helpful consultation.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(5,2,4,5,'Short waiting time and clear advice.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(6,3,3,5,'Explained everything patiently.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(7,3,4,4,'Very helpful consultation.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(8,4,4,5,'Explained everything patiently.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(9,4,5,4,'Very helpful consultation.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(10,4,1,5,'Short waiting time and clear advice.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(11,5,5,5,'Explained everything patiently.','2026-12-05 22:43:36','2026-12-05 22:43:36'),(12,5,1,4,'Very helpful consultation.','2026-12-05 22:43:36','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `symptoms`
--

LOCK TABLES `symptoms` WRITE;
/*!40000 ALTER TABLE `symptoms` DISABLE KEYS */;
INSERT INTO `symptoms` (`id`, `name`, `specialization`) VALUES (1,'chest pain','Cardiologist'),(2,'blood pressure','Cardiologist'),(3,'palpitations','Cardiologist'),(4,'heart','Cardiologist'),(5,'rash','Dermatologist'),(6,'acne','Dermatologist'),(7,'itching','Dermatologist'),(8,'hair fall','Dermatologist'),(9,'skin','Dermatologist'),(10,'child fever','Pediatrician'),(11,'vaccination','Pediatrician'),(12,'child','Pediatrician'),(13,'joint pain','Orthopedic'),(14,'back pain','Orthopedic'),(15,'fracture','Orthopedic'),(16,'knee','Orthopedic'),(17,'fever','General Physician'),(18,'cold','General Physician'),(19,'cough','General Physician'),(20,'headache','General Physician'),(21,'stomach ache','General Physician'),(22,'migraine','Neurologist'),(23,'seizure','Neurologist'),(24,'numbness','Neurologist'),(25,'dizziness','Neurologist');
/*!40000 ALTER TABLE `symptoms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `phone`, `role`, `is_active`, `created_at`, `updated_at`) VALUES (1,'Admin User','admin@medicare.in','$2b$10$gPjfZR1aysZALyG9yPjXG.e/F/28DLBCp.Ml1vNwYNYqt4zFp02nW','9876500001','ADMIN',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(2,'Neha Verma','pharma@medicare.in','$2b$10$Vfq4N5hreKS1iF1uy2FUwO841Vd9pemwSG2iqMmZbQYf9ClNfrBOm','9876500002','PHARMACIST',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(3,'Dr. Ananya Rao','dr.rao@medicare.in','$2b$10$IDPwpnIgtisasKkJvIC9cevb7vCQ5HsZa4pUu7UK4Q3kcnBUpVNvu','9876500100','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(4,'Dr. Vikram Khan','dr.khan@medicare.in','$2b$10$HHjdJAc15.gWVsz663xYZ.ExfFETqmcS87Oc33SNWVacDAbsRLkzy','9876500101','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(5,'Dr. Meera Iyer','dr.iyer@medicare.in','$2b$10$a9EtVQQNBcV7/vn5yyPfyO.RAMcJY1fUhtEC/CIOnI/G.ZdTRAeF2','9876500102','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(6,'Dr. Arjun Nair','dr.nair@medicare.in','$2b$10$DG4InQzFzc1KDMmUjdepa.tcWI3I.utRjFqnthxQmEbiUsw9nNGta','9876500103','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(7,'Dr. Kavya Shah','dr.shah@medicare.in','$2b$10$llbXMEbQOHjccs7y5DsQ2eSJWq/R/IT.v3fmHx.uylkwVRfx4tzT.','9876500104','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(8,'Dr. Rohit Das','dr.das@medicare.in','$2b$10$UuhUtUFgn2htBY5lS1oxk.fSdM/fo9vOhHbzT0HoYHcbTu1MO8WVi','9876500105','DOCTOR',1,'2026-11-05 09:00:00','2026-12-05 22:43:35'),(9,'Priya Patel','priya@medicare.in','$2b$10$g86W3lLi81vJuhhtTScD0.Q2RFslBqsM5sUkj4VeCBLZzYuYrXE3e','9876500200','PATIENT',1,'2026-11-15 09:00:00','2026-12-05 22:43:35'),(10,'Aarav Sharma','aarav@medicare.in','$2b$10$8Gfd3T6pFT8WbupO2Wo8Zunb3xKHOlIdcb3A7FimQ2EZ4Y7JsEEZS','9876500201','PATIENT',1,'2026-11-23 09:00:00','2026-12-05 22:43:36'),(11,'Rohan Mehta','rohan@medicare.in','$2b$10$56snn633.qM1wLoUkAioEu8cWoKv3VoziHsaWQAoirwIkn628qUfW','9876500202','PATIENT',1,'2026-11-27 09:00:00','2026-12-05 22:43:36'),(12,'Sneha Reddy','sneha@medicare.in','$2b$10$Lma14xp0pvSz42hm3wOslerque85LlDH6RFva65S4qWorvHAyIViK','9876500203','PATIENT',1,'2026-12-02 09:00:00','2026-12-05 22:43:36'),(13,'Karan Singh','karan@medicare.in','$2b$10$9HD0cPmrkeKB4HWzc.PPeemcavyA.obOHJnE4R/dEreibZ1Pf8x5m','9876500204','PATIENT',1,'2026-12-04 09:00:00','2026-12-05 22:43:36');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 16:30:15
