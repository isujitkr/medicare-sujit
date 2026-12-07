import useFetch from '../../hooks/useFetch';
import AppointmentActions from '../../components/AppointmentActions';
import { Badge, Empty, PageTitle, StatCard, State, Table } from '../../components/ui';
import { date, time, toDateString } from '../../utils/format';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/dashboard/doctor');

  return (
    <>
      <PageTitle title="Today's Queue" subtitle={date(toDateString())} />
      <State loading={loading} error={error} reload={reload}>
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Today's appointments" value={data.todayTotal} />
              <StatCard label="Pending" value={data.pending} />
              <StatCard label="Completed" value={data.completed} />
              <StatCard label="My patients" value={data.totalPatients} />
            </div>
            {data.queue.length ? (
              <Table head={['Time', 'Patient', 'Reason', 'Status', 'Actions']}>
                {data.queue.map((a) => (
                  <tr key={a.id}>
                    <td className="font-semibold">{time(a.slotTime)}</td>
                    <td><Link className="link" to={`/appointments/${a.id}`}>{a.patient.user.name}</Link></td>
                    <td>{a.reason}</td>
                    <td><Badge value={a.status} /></td>
                    <td><AppointmentActions appointment={a} onChange={reload} /></td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Empty>No patients booked for today</Empty>
            )}
          </div>
        )}
      </State>
    </>
  );
}
