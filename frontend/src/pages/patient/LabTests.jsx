import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { PageTitle, Pagination, SearchBox, State } from '../../components/ui';
import { money, toDateString } from '../../utils/format';
import BookingList from '../../components/BookingList';

export default function LabTests() {
  const { filters, params, set, setPage } = useFilters({ q: '' });
  const tests = useFetch('/labs/tests', params);
  const [bookingDate, setBookingDate] = useState(toDateString());
  const [version, setVersion] = useState(0);
  const { busy, run } = useAction();

  const book = async (test) => {
    if (await run(() => api.post('/labs/bookings', { labTestId: test.id, bookingDate }), `${test.name} booked`)) {
      setVersion((v) => v + 1); // reload "My Lab Bookings"
    }
  };

  return (
    <>
      <PageTitle title="Lab Tests">
        <label className="text-sm">
          Sample date <input className="input w-auto" type="date" min={toDateString()} value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
        </label>
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search tests..." />
      </PageTitle>
      <State {...tests} empty={!tests.data?.data.length} emptyText="No tests found">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tests.data?.data.map((t) => (
            <div key={t.id} className="card">
              <p className="font-bold">{t.name}</p>
              <p className="text-sm text-slate-500">{t.description}</p>
              <p className="my-2 text-sm"><b>{money(t.price)}</b> • Report in {t.turnaroundHours} hrs</p>
              <button className="btn btn-sm" disabled={busy || !bookingDate} onClick={() => book(t)}>Book</button>
            </div>
          ))}
        </div>
      </State>
      <Pagination data={tests.data} onChange={setPage} />
      <h2 className="mb-3 mt-8 font-bold">My Lab Bookings</h2>
      <BookingList key={version} />
    </>
  );
}
