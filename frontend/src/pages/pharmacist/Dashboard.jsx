import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import StockAlerts from '../../components/StockAlerts';
import { PageTitle, StatCard, State } from '../../components/ui';

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/dashboard/pharmacist');

  return (
    <>
      <PageTitle title="Pharmacy Dashboard">
        <Link className="btn btn-outline" to="/medicines">Manage stock</Link>
        <Link className="btn" to="/orders">View orders</Link>
      </PageTitle>
      <State loading={loading} error={error} reload={reload}>
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Medicines" value={data.total} />
              <StatCard label="Pending orders" value={data.pendingOrders} />
              <StatCard label="Low stock (< 10)" value={data.lowStock.length} />
              <StatCard label="Out of stock" value={data.outOfStock} />
            </div>
            {data.expired.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                ⚠ Expired medicines (cannot be ordered): {data.expired.map((m) => m.name).join(', ')}
              </div>
            )}
            <h2 className="font-bold">Stock alerts</h2>
            <StockAlerts lowStock={data.lowStock} expired={data.expired} />
          </div>
        )}
      </State>
    </>
  );
}
