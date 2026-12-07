import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { Avatar, Badge, Empty, PageTitle, StatCard, State, Table } from '../../components/ui';
import { date, money, time } from '../../utils/format';

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch('/dashboard/patient');
  const { busy, run } = useAction();
  const next = data?.nextAppointment;

  const cancel = async () => {
    if (!window.confirm('Cancel this appointment?')) return;
    if (await run(() => api.patch(`/appointments/${next.id}/cancel`), 'Appointment cancelled')) reload();
  };

  return (
    <>
      <PageTitle title={`Namaste, ${user.name.split(' ')[0]}`} subtitle="Here's your health summary for today">
        {data && <span className="rounded-full bg-brand-light px-4 py-1 text-sm font-semibold text-brand">🔔 {data.notifications} notifications</span>}
      </PageTitle>
      <State loading={loading} error={error} reload={reload}>
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Upcoming" value={data.upcoming} hint="appointments" />
              <StatCard label="Prescriptions" value={data.activePrescriptions} hint="active" />
              <StatCard label="Lab Reports" value={data.labReportsReady} hint="ready" />
              <StatCard label="Medicines" value={money(data.medicineSpend)} hint="this month" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="card">
                <p className="mb-3 font-bold text-brand">Next Appointment</p>
                {next ? (
                  <>
                    <div className="flex items-center gap-3">
                      <Avatar name={next.doctor.user.name} />
                      <div>
                        <p className="font-semibold">{next.doctor.user.name}</p>
                        <p className="text-sm text-slate-500">
                          {next.doctor.specialization} • {date(next.appointmentDate)}, {time(next.slotTime)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link className="btn btn-sm" to={`/appointments/${next.id}`}>View Details</Link>
                      <Link className="btn btn-outline btn-sm" to={`/doctors/${next.doctorId}/book?reschedule=${next.id}`}>Reschedule</Link>
                      <button className="btn btn-danger btn-sm" disabled={busy} onClick={cancel}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-slate-500">No upcoming appointments.</p>
                )}
              </div>
              <div className="card bg-brand text-white">
                <p className="mb-3 font-bold">Quick Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  {[['/doctors', '+ Book Appointment'], ['/lab-tests', 'Book Lab Test'], ['/pharmacy', '+ Order Medicine'], ['/lab-tests', 'Download Report']].map(([to, label]) => (
                    <Link key={label} to={to} className="rounded-lg bg-white px-3 py-3 text-center text-sm font-semibold text-brand">{label}</Link>
                  ))}
                </div>
              </div>
            </div>

            <h2 className="font-bold">Recent Visits & Prescriptions</h2>
            {data.recentVisits.length ? (
              <Table head={['Date', 'Doctor', 'Reason', 'Status']}>
                {data.recentVisits.map((v) => (
                  <tr key={v.key} className="cursor-pointer hover:bg-slate-50" onClick={() => navigate(v.link)}>
                    <td>{date(v.date)}</td>
                    <td>{v.doctor}</td>
                    <td>{v.reason}</td>
                    <td><Badge value={v.status} /></td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Empty>No visits yet</Empty>
            )}
          </div>
        )}
      </State>
    </>
  );
}
