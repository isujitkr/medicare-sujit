import { useSelector } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { Badge, PageTitle, Pagination, SearchBox, Select, State, Table } from '../../components/ui';
import { date, money } from '../../utils/format';

export default function Orders() {
  const role = useSelector((s) => s.auth.user.role);
  const { filters, params, set, setPage } = useFilters({ q: '', status: '' });
  const list = useFetch('/orders', params);
  const { busy, run } = useAction();

  const change = async (order, status) => {
    if (status === 'CANCELLED' && !window.confirm('Cancel this order?')) return;
    if (await run(() => api.patch(`/orders/${order.id}/status`, { status }), `Order ${status.toLowerCase()}`)) list.reload();
  };

  return (
    <>
      <PageTitle title={role === 'PATIENT' ? 'My Orders' : 'Medicine Orders'}>
        {role !== 'PATIENT' && <SearchBox value={filters.q} onChange={set('q')} placeholder="Search patient..." />}
        <Select label="All statuses" value={filters.status} onChange={set('status')} options={[['PENDING', 'Pending'], ['DELIVERED', 'Delivered'], ['CANCELLED', 'Cancelled']]} />
      </PageTitle>
      <State {...list} empty={!list.data?.data.length} emptyText="No orders found">
        <Table head={['Order', 'Date', 'Patient', 'Items', 'Total', 'Status', 'Action']}>
          {list.data?.data.map((o) => (
            <tr key={o.id}>
              <td>#ORD-{o.id}</td>
              <td>{date(o.createdAt)}</td>
              <td>{o.patient.user.name}</td>
              <td>{o.items.map((i) => `${i.medicine.name} × ${i.qty}`).join(', ')}</td>
              <td>{money(o.totalAmount)}</td>
              <td><Badge value={o.status} /></td>
              <td className="space-x-2 whitespace-nowrap">
                {o.status === 'PENDING' && (
                  <>
                    {role !== 'PATIENT' && <button className="btn btn-sm" disabled={busy} onClick={() => change(o, 'DELIVERED')}>Mark delivered</button>}
                    <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => change(o, 'CANCELLED')}>Cancel</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={list.data} onChange={setPage} />
    </>
  );
}
