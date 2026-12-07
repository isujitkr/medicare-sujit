import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useAction from '../hooks/useAction';
import api from '../api/client';
import { toDateString } from '../utils/format';

// Buttons shown for an appointment depend on the role and status
export default function AppointmentActions({ appointment: a, onChange }) {
  const role = useSelector((s) => s.auth.user.role);
  const { busy, run } = useAction();
  const confirmed = a.status === 'CONFIRMED';
  const due = a.appointmentDate <= toDateString(); // today or earlier
  const staff = role === 'DOCTOR' || role === 'ADMIN';

  const change = async (url, body, message, question) => {
    if (question && !window.confirm(question)) return;
    if (await run(() => api.patch(`/appointments/${a.id}/${url}`, body), message)) onChange();
  };

  return (
    <div className="flex flex-wrap gap-2">
      {confirmed && role !== 'DOCTOR' && (
        <>
          <Link className="btn btn-outline btn-sm" to={`/doctors/${a.doctorId}/book?reschedule=${a.id}`}>Reschedule</Link>
          <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => change('cancel', {}, 'Appointment cancelled', 'Cancel this appointment?')}>
            Cancel
          </button>
        </>
      )}
      {confirmed && staff && due && (
        <>
          <button className="btn btn-sm" disabled={busy} onClick={() => change('status', { status: 'COMPLETED' }, 'Visit completed')}>Complete</button>
          <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => change('status', { status: 'NO_SHOW' }, 'Marked as no-show', 'Mark as no-show?')}>
            No-show
          </button>
        </>
      )}
      {a.prescription ? (
        <Link className="btn btn-outline btn-sm" to={`/prescriptions/${a.prescription.id}`}>View Prescription</Link>
      ) : (
        staff && due && ['CONFIRMED', 'COMPLETED'].includes(a.status) && (
          <Link className="btn btn-outline btn-sm" to={`/appointments/${a.id}/prescribe`}>Write Prescription</Link>
        )
      )}
    </div>
  );
}
