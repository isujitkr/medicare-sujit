import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import Calendar from '../../components/Calendar';
import { PageTitle, State } from '../../components/ui';
import { date, money, time, toDateString } from '../../utils/format';

// New booking, or reschedule when ?reschedule=<appointmentId>
export default function BookAppointment() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const rescheduleId = search.get('reschedule');
  const isAdmin = useSelector((s) => s.auth.user.role === 'ADMIN');

  const thisMonth = toDateString().slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [selectedDate, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const doctor = useFetch(`/doctors/${id}`);
  const calendar = useFetch(`/doctors/${id}/calendar`, { month });
  const slots = useFetch(selectedDate ? `/doctors/${id}/slots` : null, { date: selectedDate });
  const patients = useFetch(isAdmin && !rescheduleId ? '/admin/patients' : null, { q: patientSearch, limit: 50 });
  const { busy, run } = useAction();

  const needsPatient = isAdmin && !rescheduleId;
  const ready = selectedDate && slot && (rescheduleId || reason.trim()) && (!needsPatient || patientId);

  const confirm = async () => {
    const body = { doctorId: Number(id), date: selectedDate, time: slot, reason, patientId: patientId || undefined };
    const result = await run(() =>
      rescheduleId ? api.patch(`/appointments/${rescheduleId}/reschedule`, body) : api.post('/appointments', body)
    );
    if (result) setConfirmed(result.data);
    else {
      // Someone else may have taken the slot: load fresh data
      setSlot('');
      slots.reload();
      calendar.reload();
    }
  };

  if (confirmed) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <p className="text-4xl">✅</p>
        <h1 className="mt-2 text-xl font-bold">{rescheduleId ? 'Appointment rescheduled' : 'Appointment confirmed'}</h1>
        <p className="mt-2">Appointment ID: <b>#APT-{confirmed.id}</b></p>
        <p className="text-sm text-slate-600">{doctor.data?.user.name} • {date(confirmed.appointmentDate)}, {time(confirmed.slotTime)}</p>
        <Link className="btn mt-4" to="/appointments">View appointments</Link>
      </div>
    );
  }

  return (
    <State loading={doctor.loading} error={doctor.error} reload={doctor.reload}>
      {doctor.data && (
        <>
          <PageTitle
            title={`${rescheduleId ? 'Reschedule' : 'Book'} Appointment — ${doctor.data.user.name}`}
            subtitle={`${doctor.data.specialization} • Pick a date, then a free time slot`}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card">
              <State loading={calendar.loading && !calendar.data} error={calendar.error} reload={calendar.reload}>
                {calendar.data && (
                  <Calendar
                    month={month}
                    days={calendar.data}
                    selected={selectedDate}
                    canGoBack={month > thisMonth}
                    onMonth={(value) => { setMonth(value); setDate(''); setSlot(''); }}
                    onSelect={(value) => { setDate(value); setSlot(''); }}
                  />
                )}
              </State>
            </div>
            <div className="card">
              <p className="mb-3 font-bold">Available Slots {selectedDate && `— ${date(selectedDate)}`}</p>
              {!selectedDate ? (
                <p className="text-sm text-slate-500">Select a date to see slots.</p>
              ) : (
                <State loading={slots.loading} error={slots.error} reload={slots.reload} empty={!slots.data?.length} emptyText="No slots on this day">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {slots.data?.map((s) => (
                      <button
                        key={s.time}
                        disabled={s.booked || s.past}
                        onClick={() => setSlot(s.time)}
                        className={`btn btn-sm py-2 ${slot === s.time ? '' : 'btn-outline'}`}
                      >
                        {time(s.time)} {s.booked && '· Booked'}
                      </button>
                    ))}
                  </div>
                </State>
              )}
              {needsPatient && (
                <div className="mt-4 space-y-2">
                  <input className="input" placeholder="Search patient..." value={patientSearch} onChange={(e) => setPatientSearch(e.target.value)} />
                  <select className="input" aria-label="Patient" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                    <option value="">Select patient</option>
                    {patients.data?.data.map((p) => <option key={p.id} value={p.id}>{p.user.name} ({p.user.phone})</option>)}
                  </select>
                </div>
              )}
              {!rescheduleId && (
                <label className="mt-4 block text-sm font-medium">
                  Reason for visit
                  <textarea className="input mt-1" rows="2" maxLength="500" placeholder="e.g. Chest pain since 2 days..." value={reason} onChange={(e) => setReason(e.target.value)} />
                </label>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy p-4 text-white">
            <p className="text-sm">
              <b>Summary:</b> {doctor.data.user.name} • {selectedDate ? date(selectedDate) : 'No date'}{slot && `, ${time(slot)}`} • {money(doctor.data.consultationFee)}
            </p>
            <button className="btn" disabled={!ready || busy} onClick={confirm}>
              {rescheduleId ? 'Confirm Reschedule' : 'Confirm Booking'}
            </button>
          </div>
        </>
      )}
    </State>
  );
}
