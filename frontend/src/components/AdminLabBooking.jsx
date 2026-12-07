import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import useAction from '../hooks/useAction';
import api from '../api/client';
import { toDateString } from '../utils/format';

// Admin books a lab test for any patient
export default function AdminLabBooking({ onBooked }) {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ patientId: '', labTestId: '', bookingDate: toDateString() });
  const patients = useFetch('/admin/patients', { q: search, limit: 50 });
  const tests = useFetch('/labs/tests', { limit: 100 });
  const { busy, run } = useAction();
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.post('/labs/bookings', form), 'Lab test booked')) onBooked();
  };

  return (
    <form onSubmit={submit} className="card mb-4 flex flex-wrap items-center gap-2">
      <b className="text-sm">Book for patient:</b>
      <input className="input w-44" placeholder="Search patient..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <select className="input w-auto" required aria-label="Patient" value={form.patientId} onChange={set('patientId')}>
        <option value="">Select patient</option>
        {patients.data?.data.map((p) => <option key={p.id} value={p.id}>{p.user.name}</option>)}
      </select>
      <select className="input w-auto" required aria-label="Lab test" value={form.labTestId} onChange={set('labTestId')}>
        <option value="">Select test</option>
        {tests.data?.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <input className="input w-auto" type="date" required aria-label="Sample date" min={toDateString()} value={form.bookingDate} onChange={set('bookingDate')} />
      <button className="btn" disabled={busy}>Book</button>
    </form>
  );
}
