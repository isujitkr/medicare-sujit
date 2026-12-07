# MediCare — Smart Hospital & Pharmacy Management System

A role-based web app for patients, doctors, pharmacists and admins: doctor search, live appointment booking, prescriptions, pharmacy stock and orders, lab tests and dashboards. All data comes from REST APIs and MySQL.

## Tech choices
| Layer | Choice |
|---|---|
| Frontend | React 19 (Vite), React Router, Redux Toolkit (auth and cart), Axios, Tailwind CSS 4, Chart.js, React Hook Form |
| Backend | Node.js 22, Express 5, Sequelize 6, JWT, bcryptjs, express-validator, Multer, PDFKit |
| Database | MySQL 8 |

Plain JavaScript; no TypeScript or Docker. Use Node 20.19+ or 22.12+.

## Setup (about 10 minutes)

### 1. Database (restore the dump)
```bash
mysql -u root -p < database/medicare_dump.sql
```
This creates the `medicare` database with schema and demo data. On Windows run it in Command Prompt (PowerShell does not support `<`).

### 2. Backend (port 5000)
```bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
# edit .env: set DB_PASSWORD and a long random JWT_SECRET
npm run seed             # optional but recommended, see note below
npm start
```
**Note on dates:** the dump has fixed dates (made on 5 Dec 2026). `npm run seed` rebuilds all tables with dates relative to today, so "Today's Queue" and the 7-day charts have data. It erases existing data in that database.

### 3. Frontend (port 5173)
```bash
cd frontend
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```
Open http://localhost:5173

### Environment variables
| File | Variable | Meaning |
|---|---|---|
| backend/.env | PORT | API port (5000) |
| | DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD | MySQL connection |
| | JWT_SECRET, JWT_EXPIRES_IN | Token signing and lifetime |
| | CLIENT_URL | Allowed frontend origin (CORS) |
| | TZ, DB_TIMEZONE | Hospital local time (Asia/Kolkata, +05:30) |
| frontend/.env | VITE_API_URL | API base URL |

## Demo logins
| Role | Email | Password |
|---|---|---|
| Admin | admin@medicare.in | admin123 |
| Doctor | dr.rao@medicare.in | doctor123 |
| Patient | priya@medicare.in | patient123 |
| Pharmacist | pharma@medicare.in | pharma123 |

Other seeded accounts: dr.khan, dr.iyer, dr.nair, dr.shah, dr.das (doctor123) and aarav, rohan, sneha, karan (patient123), all `@medicare.in`.

**How accounts are created:** public registration always creates a Patient. The admin creates doctors and patients. The admin and pharmacist accounts come from the seed.

## Tests
```bash
cd backend && npm test
```
13 API tests covering rules R1–R10. They use a separate `medicare_test` database (the DB user needs permission to create it).

## Folder structure
```
medicare/
  backend/    src/{config,models,routes,controllers,services,middleware,utils}, seed/, tests/
  frontend/   src/{api,store,hooks,components,pages}
  database/   schema.sql, seed.sql, medicare_dump.sql
  docs/       API.md, Postman collection, ER diagram, screenshots
```

## Business rules (enforced on the backend)
| # | Rule | Where |
|---|---|---|
| R1 | No double booking (409) | `appointmentService` + unique key on doctor, date, slot |
| R2 | No past, weekly-off or out-of-hours booking | `appointmentService` |
| R3 | Only Confirmed visits can be cancelled or rescheduled; one visit per patient per time | `appointmentService` + unique key |
| R4 | Stock never negative | Transaction with row locks + CHECK constraint |
| R5 | Doctors prescribe only for their own appointments | `prescriptionController` |
| R6 | Users see only their own data | `utils/scope.js` |
| R7 | Unique email, 10-digit phone | DB unique + validation |
| R8 | Expired medicines cannot be ordered; shown to pharmacist and admin | `orderService`, dashboards |
| R9 | Deactivated doctor is hidden and cannot be booked | `doctorController`, `appointmentService` |
| R10 | Lists are paginated; search is case-insensitive partial | `utils/query.js` |

## Edge cases
- **Two patients book the same slot at once:** the database unique key lets only one succeed; the other gets "Slot already booked".
- **Cancelled slots:** the generated column `active_flag` is NULL for cancelled rows, so the slot can be booked again.
- **Doctor deactivated after bookings:** history stays; the appointment list flags the doctor. The admin can cancel those appointments.
- **Medicine removed after being prescribed:** soft delete (`is_active = false`), so old prescriptions and orders still display it.
- **Account deletion:** accounts are only deactivated, never deleted, so appointment history is kept. A deactivated user is logged out on the next request.
- **Fee changes:** each appointment stores the fee at booking time, so past revenue does not change.

## Definitions
- Revenue = fees of completed visits + medicine orders that are not cancelled.
- Active prescription = its longest medicine duration has not ended.
- Symptom search uses the `symptoms` table (e.g. "fever" finds General Physician, and Pediatrician through "child fever").

## Features
Login with roles; patient, doctor, pharmacist and admin dashboards; doctor search, filters, sort and pagination; booking calendar with live slots; reschedule and cancel; today's queue; prescriptions with print/PDF; cart and orders; medicine management with low-stock and expiry alerts; lab tests with status flow and report download; admin management of doctors and patients; profile and password change.

## Limitations
- Payments, SMS/email and notifications are simulated.
- "Forgot password" is a placeholder.
- No CSV/Excel export, patient review submission, refresh tokens or Swagger (bonus items). Seeded reviews are shown on doctor profiles.
- The token is kept in localStorage.
- Prescription PDF uses the browser's "Print → Save as PDF".
- Lab reports without an uploaded file download as a sample PDF. Uploaded files are stored in `backend/uploads/`.

## Screenshots
| Login | Patient dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Patient](docs/screenshots/patient-dashboard.png) |
| **Find doctors** | **Booking** |
| ![Doctors](docs/screenshots/doctors.png) | ![Booking](docs/screenshots/booking.png) |
| **Today's queue** | **Write prescription** |
| ![Queue](docs/screenshots/doctor-queue.png) | ![Write](docs/screenshots/write-prescription.png) |
| **Prescription** | **Pharmacy** |
| ![Rx](docs/screenshots/prescription.png) | ![Pharmacy](docs/screenshots/pharmacy.png) |
| **Pharmacist dashboard** | **Admin dashboard** |
| ![Pharmacist](docs/screenshots/pharmacist-dashboard.png) | ![Admin](docs/screenshots/admin-dashboard.png) |
| **Admin: doctors** | |
| ![Doctors admin](docs/screenshots/admin-doctors.png) | |

ER diagram: [docs/er-diagram.png](docs/er-diagram.png) · API: [docs/API.md](docs/API.md)
