import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { PageTitle, State } from '../../components/ui';
import { date, toDateString } from '../../utils/format';

const FREQUENCIES = ['Once daily', 'Twice daily', 'Thrice daily', 'Once at night', 'When needed', 'Apply thinly'];

// New: /appointments/:appointmentId/prescribe   Edit: /prescriptions/:id/edit
export default function PrescriptionForm() {
  const { id, appointmentId } = useParams();
  const navigate = useNavigate();
  const rx = useFetch(id ? `/prescriptions/${id}` : null);
  const visit = appointmentId || rx.data?.appointmentId;
  const appointment = useFetch(visit ? `/appointments/${visit}` : null);

  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const medicines = useFetch(search ? '/medicines' : null, { q: search, limit: 8 });
  const labTests = useFetch('/labs/tests', { limit: 100 });
  const [labTestId, setLabTestId] = useState('');
  const { busy, run } = useAction();

  useEffect(() => {
    if (!rx.data) return;
    setNotes(rx.data.notes || '');
    setItems(rx.data.items.map(({ medicineId, medicine, dose, frequency, duration, quantity }) => ({ medicineId, name: medicine.name, dose, frequency, duration, quantity })));
  }, [rx.data]);

  const addMedicine = (m) => {
    if (!items.some((i) => i.medicineId === m.id)) {
      setItems([...items, { medicineId: m.id, name: m.name, dose: '1 tab', frequency: 'Once daily', duration: 3, quantity: 3 }]);
    }
    setSearch('');
  };
  const change = (index, field, value) => setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));

  const save = async (e) => {
    e.preventDefault();
    const body = { appointmentId: Number(visit), notes, items };
    const result = await run(() => (id ? api.put(`/prescriptions/${id}`, body) : api.post('/prescriptions', body)), 'Prescription saved');
    if (result) navigate(`/prescriptions/${result.data.id}`);
  };

  const orderTest = () =>
    run(() => api.post('/labs/bookings', { labTestId: Number(labTestId), appointmentId: Number(visit), patientId: appointment.data.patientId, bookingDate: toDateString() }), 'Lab test ordered');

  const a = appointment.data;
  return (
    <State loading={appointment.loading || rx.loading} error={appointment.error || rx.error} reload={appointment.reload}>
      {a && (
        <>
          <PageTitle
            title={`Rx — ${a.doctor.user.name}, ${a.doctor.qualifications}`}
            subtitle={`Patient: ${a.patient.user.name} • ${a.patient.age ?? '-'} yrs • Visit ${date(a.appointmentDate)} • Allergies: ${a.patient.allergies || 'none recorded'}`}
          />
          <form onSubmit={save} className="card space-y-4">
            <div>
              <input className="input" type="search" placeholder="Search medicine to add..." value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && (
                <div className="mt-1 rounded-lg border border-slate-200">
                  {medicines.data?.data.map((m) => (
                    <button type="button" key={m.id} className="block w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => addMedicine(m)}>
                      + {m.name} <span className="text-xs text-slate-500">({m.stock ? `${m.stock} in stock` : 'out of stock'}{m.expired ? ', expired' : ''})</span>
                    </button>
                  ))}
                  {!medicines.loading && !medicines.data?.data.length && <p className="p-3 text-sm text-slate-500">No medicines found</p>}
                </div>
              )}
            </div>

            {!items.length && <p className="text-sm text-slate-500">No medicines added yet.</p>}
            {items.map((item, i) => (
              <div key={item.medicineId} className="grid grid-cols-2 items-end gap-2 border-b border-slate-100 pb-3 text-xs sm:grid-cols-6">
                <b className="col-span-2 self-center text-sm sm:col-span-1">{item.name}</b>
                <label>Dose<input className="input" required maxLength="50" value={item.dose} onChange={(e) => change(i, 'dose', e.target.value)} /></label>
                <label>Frequency
                  <select className="input" value={item.frequency} onChange={(e) => change(i, 'frequency', e.target.value)}>
                    {FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </label>
                <label>Days<input className="input" type="number" min="1" required value={item.duration} onChange={(e) => change(i, 'duration', e.target.value)} /></label>
                <label>Quantity<input className="input" type="number" min="1" required value={item.quantity} onChange={(e) => change(i, 'quantity', e.target.value)} /></label>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(items.filter((_, n) => n !== i))}>Remove</button>
              </div>
            ))}

            <label className="block text-sm font-medium">
              Advice
              <textarea className="input mt-1" rows="3" maxLength="2000" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <button className="btn" disabled={busy || !items.length}>Save Prescription</button>
          </form>

          <div className="card mt-4 flex flex-wrap items-center gap-2">
            <b className="text-sm">Order a lab test:</b>
            <select className="input w-auto" aria-label="Lab test" value={labTestId} onChange={(e) => setLabTestId(e.target.value)}>
              <option value="">Select test</option>
              {labTests.data?.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button className="btn btn-outline" disabled={!labTestId || busy} onClick={orderTest}>Order Test</button>
          </div>
        </>
      )}
    </State>
  );
}
