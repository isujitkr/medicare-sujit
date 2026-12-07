import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import { addItem } from '../../store/cartSlice';
import { Badge, PageTitle, Pagination, SearchBox, State } from '../../components/ui';
import { money } from '../../utils/format';

export default function Pharmacy() {
  const { filters, params, set, setPage } = useFilters({ q: '' });
  const medicines = useFetch('/medicines', { ...params, limit: 12 });
  const items = useSelector((s) => s.cart.items);
  const dispatch = useDispatch();
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const add = (medicine) => {
    dispatch(addItem({ medicine }));
    toast.success(`${medicine.name} added to cart`);
  };

  const stockBadge = (m) => {
    if (m.expired) return <Badge color="red">Expired</Badge>;
    if (m.stock === 0) return <Badge color="red">Out of stock</Badge>;
    if (m.lowStock) return <Badge color="amber">Low stock • {m.stock}</Badge>;
    return <Badge color="green">In stock • {m.stock}</Badge>;
  };

  return (
    <>
      <PageTitle title="Pharmacy — Order Medicines" subtitle="Stock is checked and reduced when you order">
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search medicine or category..." />
        <Link className="btn" to="/cart">View Cart ({items.length}) • {money(total)}</Link>
      </PageTitle>
      <State {...medicines} empty={!medicines.data?.data.length} emptyText="No medicines found">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.data?.data.map((m) => (
            <div key={m.id} className="card">
              <p className="font-bold">{m.name}</p>
              <p className="text-xs text-slate-500">{m.category}</p>
              <p className="my-1 font-semibold text-brand">{money(m.price)}</p>
              <div className="flex items-center justify-between">
                {stockBadge(m)}
                {m.stock === 0 ? (
                  <button className="btn btn-outline btn-sm" onClick={() => toast("We'll notify you when it is back (simulated)")}>Notify</button>
                ) : (
                  <button className="btn btn-sm" disabled={m.expired} onClick={() => add(m)}>Add</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </State>
      <Pagination data={medicines.data} onChange={setPage} />
    </>
  );
}
