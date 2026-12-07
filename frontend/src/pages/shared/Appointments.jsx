import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import AppointmentActions from '../../components/AppointmentActions';
import { Badge, PageTitle, Pagination, SearchBox, Select, State, Table } from '../../components/ui';
import { date, time } from '../../utils/format';

const STATUSES = [['CONFIRMED', 'Confirmed'], ['COMPLETED', 'Completed'], ['CANCELLED', 'Cancelled'], ['NO_SHOW', 'No-show']];

export default function Appointments() {
  const role = useSelector((s) => s.auth.user.role);
  const { filters, params, set, setPage } = useFilters({ q: '', status: '', date: '', when: role === 'PATIENT' ? 'upcoming' : '' });
  const list = useFetch('/appointments', params);

  return (
    <>
      <PageTitle title={role === 'PATIENT' ? 'My Appointments' : 'Appointments'}>
        {role === 'PATIENT' && <Link className="btn" to="/doctors">+ Book Appointment</Link>}
      </PageTitle>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search name or reason..." />
        <Select label="All time" value={filters.when} onChange={set('when')} options={[['upcoming', 'Upcoming'], ['past', 'Past'], ['today', 'Today']]} />
        <Select label="All statuses" value={filters.status} onChange={set('status')} options={STATUSES} />
        <input className="input w-auto" type="date" aria-label="Date" value={filters.date} onChange={(e) => set('date')(e.target.value)} />
      </div>
      <State {...list} empty={!list.data?.data.length} emptyText="No appointments found">
        <Table head={['ID', 'Date & time', role === 'PATIENT' ? 'Doctor' : 'Patient', ...(role === 'ADMIN' ? ['Doctor'] : []), 'Reason', 'Status', 'Actions']}>
          {list.data?.data.map((a) => (
            <tr key={a.id}>
              <td><Link className="link" to={`/appointments/${a.id}`}>#APT-{a.id}</Link></td>
              <td className="whitespace-nowrap">{date(a.appointmentDate)}<br />{time(a.slotTime)}</td>
              <td>
                {role === 'PATIENT' ? a.doctor.user.name : a.patient.user.name}
                {role === 'PATIENT' && !a.doctor.user.isActive && <p className="text-xs text-red-600">Doctor no longer available</p>}
              </td>
              {role === 'ADMIN' && (
                <td>
                  {a.doctor.user.name}
                  {!a.doctor.user.isActive && <p className="text-xs text-red-600">Deactivated</p>}
                </td>
              )}
              <td>{a.reason}</td>
              <td><Badge value={a.status} /></td>
              <td><AppointmentActions appointment={a} onChange={list.reload} /></td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={list.data} onChange={setPage} />
    </>
  );
}
