import { useEffect } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './store/authSlice';
import { setOwner } from './store/cartSlice';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PatientDashboard from './pages/patient/Dashboard';
import Doctors from './pages/patient/Doctors';
import DoctorProfile from './pages/patient/DoctorProfile';
import BookAppointment from './pages/patient/BookAppointment';
import LabTests from './pages/patient/LabTests';
import Pharmacy from './pages/patient/Pharmacy';
import Cart from './pages/patient/Cart';
import DoctorDashboard from './pages/doctor/Dashboard';
import PrescriptionForm from './pages/doctor/PrescriptionForm';
import PharmacistDashboard from './pages/pharmacist/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import People from './pages/admin/People';
import Appointments from './pages/shared/Appointments';
import AppointmentDetail from './pages/shared/AppointmentDetail';
import Prescriptions from './pages/shared/Prescriptions';
import PrescriptionDetail from './pages/shared/PrescriptionDetail';
import Medicines from './pages/shared/Medicines';
import Orders from './pages/shared/Orders';
import LabBookings from './pages/shared/LabBookings';
import Profile from './pages/shared/Profile';

const DASHBOARDS = {
  PATIENT: PatientDashboard,
  DOCTOR: DoctorDashboard,
  PHARMACIST: PharmacistDashboard,
  ADMIN: AdminDashboard,
};

// Needs login; optionally limited to roles. The backend checks again on every API call.
function Protected({ roles }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

const only = (...roles) => <Protected roles={roles} />;

function NotFound() {
  return (
    <div className="p-16 text-center">
      <h1 className="text-5xl font-bold text-brand">404</h1>
      <p className="mb-4 mt-2">Page not found</p>
      <Link className="btn" to="/">Go home</Link>
    </div>
  );
}

export default function App() {
  const { user, loading } = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (localStorage.getItem('token')) dispatch(loadUser());
  }, [dispatch]);

  useEffect(() => {
    if (user) dispatch(setOwner(user.id));
  }, [user, dispatch]);

  if (loading) return <Spinner />;
  const Dashboard = user && DASHBOARDS[user.role];

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      <Route element={<Protected />}>
        <Route element={<Layout />}>
          <Route index element={Dashboard && <Dashboard key={user.id} />} />
          <Route path="profile" element={<Profile />} />
          <Route path="prescriptions" element={<Prescriptions />} />
          <Route path="prescriptions/:id" element={<PrescriptionDetail />} />

          <Route element={only('PATIENT', 'DOCTOR', 'ADMIN')}>
            <Route path="appointments" element={<Appointments />} />
            <Route path="appointments/:id" element={<AppointmentDetail />} />
          </Route>
          <Route element={only('PATIENT', 'ADMIN')}>
            <Route path="doctors" element={<Doctors />} />
            <Route path="doctors/:id" element={<DoctorProfile />} />
            <Route path="doctors/:id/book" element={<BookAppointment />} />
          </Route>
          <Route element={only('PATIENT')}>
            <Route path="lab-tests" element={<LabTests />} />
            <Route path="pharmacy" element={<Pharmacy />} />
            <Route path="cart" element={<Cart />} />
          </Route>
          <Route element={only('DOCTOR', 'ADMIN')}>
            <Route path="lab-bookings" element={<LabBookings />} />
            <Route path="appointments/:appointmentId/prescribe" element={<PrescriptionForm />} />
            <Route path="prescriptions/:id/edit" element={<PrescriptionForm />} />
          </Route>
          <Route element={only('PATIENT', 'PHARMACIST', 'ADMIN')}>
            <Route path="orders" element={<Orders />} />
          </Route>
          <Route element={only('PHARMACIST', 'ADMIN')}>
            <Route path="medicines" element={<Medicines />} />
          </Route>
          <Route element={only('ADMIN')}>
            <Route path="admin/doctors" element={<People key="doctors" type="doctors" />} />
            <Route path="admin/patients" element={<People key="patients" type="patients" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
