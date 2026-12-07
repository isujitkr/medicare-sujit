# MediCare API

Base URL: `http://localhost:5000/api`

All routes except register and login need `Authorization: Bearer <token>`.

- Errors: `{ "message": "...", "status": 400, "timestamp": "..." }` (validation errors also have `errors[]`)
- Lists: `?page=1&limit=10` returns `{ data, total, page, limit, totalPages }`
- 401 = not logged in, 403 = wrong role or not your record

P = Patient, D = Doctor, Ph = Pharmacist, A = Admin

## Auth
| Method | Path | Roles | Body |
|---|---|---|---|
| POST | /auth/register | public | name, email, phone, password |
| POST | /auth/login | public | email, password, role (optional) |
| GET | /auth/me | all | |
| PUT | /auth/profile | all | name, phone, + doctor or patient fields |
| PUT | /auth/password | all | currentPassword, newPassword |

## Doctors
| Method | Path | Roles | Query |
|---|---|---|---|
| GET | /doctors | P, A | q, specialization, minExperience, minRating, minFee, maxFee, availability=today/tomorrow, sort=rating/fees/experience/name |
| GET | /doctors/specializations | P, A | |
| GET | /doctors/:id | P, A | |
| GET | /doctors/:id/slots | P, A | date=YYYY-MM-DD |
| GET | /doctors/:id/calendar | P, A | month=YYYY-MM |

## Appointments
| Method | Path | Roles | Body / query |
|---|---|---|---|
| GET | /appointments | P, D, A | q, when=upcoming/past/today, status, date |
| GET | /appointments/:id | P, D, A | |
| POST | /appointments | P, A | doctorId, date, time, reason (A also patientId) |
| PATCH | /appointments/:id/cancel | P, A | |
| PATCH | /appointments/:id/reschedule | P, A | date, time |
| PATCH | /appointments/:id/status | D, A | status=COMPLETED/NO_SHOW |

## Prescriptions
| Method | Path | Roles | Body |
|---|---|---|---|
| GET | /prescriptions, /prescriptions/:id | all (own only for P, D) | q |
| POST | /prescriptions | D, A | appointmentId, notes, items[{medicineId, dose, frequency, duration, quantity}] |
| PUT | /prescriptions/:id | D, A | notes, items[] |

## Medicines and orders
| Method | Path | Roles | Body / query |
|---|---|---|---|
| GET | /medicines | all | q, category, filter=low/out/expired |
| POST | /medicines | Ph, A | name, category, description, price, stock, expiryDate |
| PUT | /medicines/:id | Ph, A | same as POST, isActive |
| DELETE | /medicines/:id | Ph, A | soft delete |
| GET | /orders | P (own), Ph, A | q, status |
| POST | /orders | P | items[{medicineId, quantity}], prescriptionId |
| PATCH | /orders/:id/status | P (cancel own), Ph, A | status=DELIVERED/CANCELLED |

## Lab tests
| Method | Path | Roles | Body |
|---|---|---|---|
| GET | /labs/tests | P, D, A | q |
| GET | /labs/bookings | P (own), D (ordered by them), A | q, status |
| POST | /labs/bookings | P, D, A | labTestId, bookingDate (D: appointmentId, A: patientId) |
| PATCH | /labs/bookings/:id/advance | A | optional multipart file `report` |
| GET | /labs/bookings/:id/report | owner, A | downloads PDF/image |

## Dashboards and admin
| Method | Path | Roles | Body |
|---|---|---|---|
| GET | /dashboard/patient, /doctor, /pharmacist, /admin | matching role | |
| GET | /admin/doctors, /admin/patients | A | q |
| POST | /admin/doctors, /admin/patients | A | name, email, phone, password, profile fields |
| PUT | /admin/doctors/:id, /admin/patients/:id | A | same, without password |
| PATCH | /admin/doctors/:id/status, /admin/patients/:id/status | A | isActive |
