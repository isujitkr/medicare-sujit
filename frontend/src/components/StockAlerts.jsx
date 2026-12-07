import { Badge, Empty, Table } from './ui';
import { date } from '../utils/format';

export default function StockAlerts({ lowStock, expired }) {
  const rows = [...lowStock, ...expired.filter((e) => !lowStock.some((l) => l.id === e.id))];
  if (!rows.length) return <Empty>All medicines are well stocked</Empty>;
  return (
    <Table head={['Medicine', 'Stock', 'Expiry', 'Alert']}>
      {rows.map((m) => (
        <tr key={m.id}>
          <td>{m.name}</td>
          <td>{m.stock}</td>
          <td>{date(m.expiryDate)}</td>
          <td className="space-x-1">
            {m.stock === 0 && <Badge color="red">Out of stock</Badge>}
            {m.lowStock && <Badge color="amber">Low stock</Badge>}
            {m.expired && <Badge color="red">Expired</Badge>}
          </td>
        </tr>
      ))}
    </Table>
  );
}
