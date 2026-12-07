import { useSelector } from 'react-redux';
import useFetch from '../hooks/useFetch';
import useFilters from '../hooks/useFilters';
import useAction from '../hooks/useAction';
import api, { downloadFile } from '../api/client';
import { Badge, Pagination, SearchBox, Select, State, Table } from './ui';
import { date } from '../utils/format';

const STATUSES = [['BOOKED', 'Booked'], ['SAMPLE_COLLECTED', 'Sample Collected'], ['REPORT_READY', 'Report Ready']];

// Lab bookings for the logged in role. Admin can move the status forward.
export default function BookingList() {
  const role = useSelector((s) => s.auth.user.role);
  const { filters, params, set, setPage } = useFilters({ q: '', status: '' });
  const bookings = useFetch('/labs/bookings', params);
  const { busy, run } = useAction();

  const advance = async (booking, file) => {
    let form = {};
    if (file) {
      form = new FormData();
      form.append('report', file);
    }
    if (await run(() => api.patch(`/labs/bookings/${booking.id}/advance`, form), 'Status updated')) bookings.reload();
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search test or patient..." />
        <Select label="All statuses" value={filters.status} onChange={set('status')} options={STATUSES} />
      </div>
      <State {...bookings} empty={!bookings.data?.data.length} emptyText="No lab bookings">
        <Table head={['ID', 'Patient', 'Test', 'Date', 'Ordered by', 'Status', 'Action']}>
          {bookings.data?.data.map((b) => (
            <tr key={b.id}>
              <td>#LAB-{b.id}</td>
              <td>{b.patient.user.name}</td>
              <td>{b.lab_test.name}</td>
              <td>{date(b.bookingDate)}</td>
              <td>{b.orderedBy?.user.name || 'Self'}</td>
              <td><Badge value={b.status} /></td>
              <td className="space-y-1">
                {b.status === 'REPORT_READY' && (
                  <button className="btn btn-sm" disabled={busy} onClick={() => run(() => downloadFile(`/labs/bookings/${b.id}/report`, `report-${b.id}.pdf`))}>
                    Download report
                  </button>
                )}
                {role === 'ADMIN' && b.status === 'BOOKED' && (
                  <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => advance(b)}>Mark sample collected</button>
                )}
                {role === 'ADMIN' && b.status === 'SAMPLE_COLLECTED' && (
                  <>
                    <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => advance(b)}>Mark report ready</button>
                    <label className="link block cursor-pointer text-xs">
                      or upload report file
                      <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => e.target.files[0] && advance(b, e.target.files[0])} />
                    </label>
                  </>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={bookings.data} onChange={setPage} />
    </>
  );
}
