import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';

const MENUS = {
  PATIENT: [['/', 'Dashboard'], ['/appointments', 'My Appointments'], ['/doctors', 'Find Doctors'], ['/prescriptions', 'Prescriptions'], ['/lab-tests', 'Lab Tests'], ['/pharmacy', 'Pharmacy'], ['/orders', 'My Orders'], ['/profile', 'Profile']],
  DOCTOR: [['/', "Today's Queue"], ['/appointments', 'Appointments'], ['/prescriptions', 'Prescriptions'], ['/lab-bookings', 'Lab Orders'], ['/profile', 'Profile']],
  PHARMACIST: [['/', 'Dashboard'], ['/medicines', 'Medicines'], ['/orders', 'Orders'], ['/prescriptions', 'Prescriptions'], ['/profile', 'Profile']],
  ADMIN: [['/', 'Overview'], ['/admin/doctors', 'Doctors'], ['/admin/patients', 'Patients'], ['/appointments', 'Appointments'], ['/doctors', 'Book for Patient'], ['/prescriptions', 'Prescriptions'], ['/medicines', 'Medicines'], ['/orders', 'Orders'], ['/lab-bookings', 'Lab Tests'], ['/profile', 'Settings']],
};

export default function Layout() {
  const user = useSelector((s) => s.auth.user);
  const cartCount = useSelector((s) => s.cart.items.length);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  // Full reload to /login, so the next user starts on their own dashboard
  const signOut = () => {
    dispatch(logout());
    window.location.assign('/login');
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="no-print bg-navy text-slate-200 md:min-h-screen md:w-56 md:shrink-0">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="text-lg font-bold text-white">+ MediCare</Link>
          <button className="cursor-pointer text-2xl md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
        <nav className={`${open ? 'block' : 'hidden'} space-y-1 px-2 pb-4 md:block`}>
          {MENUS[user.role].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-brand text-white' : 'hover:bg-white/10'}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="no-print flex flex-wrap items-center justify-end gap-3 border-b border-slate-200 bg-white px-4 py-3 text-sm">
          {user.role === 'PATIENT' && <Link className="link" to="/cart">Cart ({cartCount})</Link>}
          <span className="text-slate-600">
            {user.name} <span className="text-xs text-slate-400">({user.role})</span>
          </span>
          <button className="btn btn-outline btn-sm" onClick={signOut}>Logout</button>
        </header>
        <main className="mx-auto max-w-6xl p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
