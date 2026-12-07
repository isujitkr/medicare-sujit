import { useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import AppointmentActions from '../../components/AppointmentActions';
import { Badge, PageTitle, State } from '../../components/ui';
import { date, money, time } from '../../utils/format';

export default function AppointmentDetail() {
  const { id } = useParams();
  const { data: a, loading, error, reload } = useFetch(`/appointments/${id}`);

  return (
    <State loading={loading && !a} error={error} reload={reload}>
      {a && (
        <>
          <PageTitle title={`Appointment #APT-${a.id}`}><Badge value={a.status} /></PageTitle>
          <div className="card space-y-2 text-sm">
            <p><b>Patient:</b> {a.patient.user.name} ({a.patient.user.phone})</p>
            <p>
              <b>Health info:</b> Age {a.patient.age ?? '-'}, Blood group {a.patient.bloodGroup || '-'}, Allergies: {a.patient.allergies || 'None recorded'}
            </p>
            <p><b>Doctor:</b> {a.doctor.user.name} ({a.doctor.specialization})</p>
            <p><b>When:</b> {date(a.appointmentDate)}, {time(a.slotTime)}</p>
            <p><b>Reason:</b> {a.reason}</p>
            <p><b>Consultation fee:</b> {money(a.fee)}</p>
            <div className="pt-2"><AppointmentActions appointment={a} onChange={reload} /></div>
          </div>
        </>
      )}
    </State>
  );
}
