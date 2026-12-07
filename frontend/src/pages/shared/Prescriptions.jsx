import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import { PageTitle, Pagination, SearchBox, State, Table } from '../../components/ui';
import { date } from '../../utils/format';

export default function Prescriptions() {
  const { filters, params, set, setPage } = useFilters({ q: '' });
  const list = useFetch('/prescriptions', params);

  return (
    <>
      <PageTitle title="Prescriptions">
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search patient or doctor..." />
      </PageTitle>
      <State {...list} empty={!list.data?.data.length} emptyText="No prescriptions yet">
        <Table head={['Rx', 'Date', 'Patient', 'Doctor', 'Medicines', '']}>
          {list.data?.data.map((rx) => (
            <tr key={rx.id}>
              <td>#RX-{rx.id}</td>
              <td>{date(rx.createdAt)}</td>
              <td>{rx.patient.user.name}</td>
              <td>{rx.doctor.user.name}</td>
              <td>{rx.items.map((i) => i.medicine.name).join(', ')}</td>
              <td><Link className="btn btn-outline btn-sm" to={`/prescriptions/${rx.id}`}>View</Link></td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={list.data} onChange={setPage} />
    </>
  );
}
