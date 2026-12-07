import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { clearCart, removeItem, setQuantity } from '../../store/cartSlice';
import { Empty, PageTitle, Table } from '../../components/ui';
import { money } from '../../utils/format';

export default function Cart() {
  const { items, prescriptionId } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Payment is simulated. The server re-checks stock and prices.
  const checkout = async () => {
    const body = { prescriptionId, items: items.map((i) => ({ medicineId: i.id, quantity: i.quantity })) };
    if (await run(() => api.post('/orders', body), 'Order placed')) {
      dispatch(clearCart());
      navigate('/orders');
    }
  };

  return (
    <>
      <PageTitle title="My Cart" subtitle={prescriptionId ? `Linked to prescription #RX-${prescriptionId}` : undefined} />
      {!items.length ? (
        <Empty>Your cart is empty. <Link className="link" to="/pharmacy">Browse medicines</Link></Empty>
      ) : (
        <>
          <Table head={['Medicine', 'Price', 'Quantity', 'Subtotal', '']}>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{money(i.price)}</td>
                <td>
                  <input
                    className="input w-20" type="number" min="1" aria-label={`Quantity of ${i.name}`} value={i.quantity}
                    onChange={(e) => dispatch(setQuantity({ id: i.id, quantity: Math.floor(Number(e.target.value)) || 1 }))}
                  />
                </td>
                <td>{money(i.price * i.quantity)}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => dispatch(removeItem(i.id))}>Remove</button></td>
              </tr>
            ))}
          </Table>
          <div className="mt-4 flex items-center justify-end gap-4">
            <p className="text-lg font-bold">Total: {money(total)}</p>
            <button className="btn" disabled={busy} onClick={checkout}>Place Order</button>
          </div>
        </>
      )}
    </>
  );
}
