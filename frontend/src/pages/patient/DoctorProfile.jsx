import { Link, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { Avatar, Empty, State } from '../../components/ui';
import { date, money, time, WEEKDAYS } from '../../utils/format';

export default function DoctorProfile() {
  const { id } = useParams();
  const { data: d, loading, error, reload } = useFetch(`/doctors/${id}`);

  return (
    <State loading={loading} error={error} reload={reload}>
      {d && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center gap-4">
            <Avatar name={d.user.name} />
            <div className="flex-1">
              <h1 className="text-xl font-bold">{d.user.name}</h1>
              <p className="font-semibold text-brand">{d.specialization}</p>
              <p className="text-sm text-slate-500">{d.experienceYears} yrs exp • <span className="text-amber-500">★</span> {d.rating} • {money(d.consultationFee)}</p>
            </div>
            <Link className="btn" to={`/doctors/${d.id}/book`}>Book Appointment</Link>
          </div>
          <div className="card space-y-2 text-sm">
            <p>{d.bio}</p>
            <p><b>Qualifications:</b> {d.qualifications}</p>
            <p><b>Timings:</b> {d.timings.days.map((n) => WEEKDAYS[n]).join(', ')}, {time(d.timings.start)} – {time(d.timings.end)}</p>
            <p><b>Next available slot:</b> {d.nextSlot ? `${date(d.nextSlot.date)}, ${time(d.nextSlot.time)}` : 'None in 14 days'}</p>
          </div>
          <h2 className="font-bold">Reviews</h2>
          {d.reviews.length ? (
            d.reviews.map((r) => (
              <div key={r.id} className="card text-sm">
                <p className="font-semibold">{r.patient.user.name} <span className="text-amber-500">{'★'.repeat(r.rating)}</span></p>
                <p className="text-slate-600">{r.comment}</p>
              </div>
            ))
          ) : (
            <Empty>No reviews yet</Empty>
          )}
        </div>
      )}
    </State>
  );
}
