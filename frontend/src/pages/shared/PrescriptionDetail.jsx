import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { addItem, setPrescription } from '../../store/cartSlice';
import { PageTitle, State, Table } from '../../components/ui';
import { date, toDateString } from '../../utils/format';

export default function PrescriptionDetail() {
  const { id } = useParams();
  const role = useSelector((s) => s.auth.user.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: rx, loading, error, reload } = useFetch(`/prescriptions/${id}`);

  // Adds every medicine that can be bought, limited to the available stock
  const orderMedicines = () => {
    const skipped = [];
    for (const { medicine, quantity } of rx.items) {
      if (!medicine.isActive || medicine.stock === 0 || medicine.expiryDate < toDateString()) skipped.push(medicine.name);
      else dispatch(addItem({ medicine, quantity }));
    }
    dispatch(setPrescription(rx.id));
    if (skipped.length) toast.error(`Not available: ${skipped.join(', ')}`);
    navigate('/cart');
  };

  return (
    <State loading={loading} error={error} reload={reload}>
      {rx && (
        <>
          <PageTitle title={`Prescription #RX-${rx.id}`}>
            <button className="btn btn-outline" onClick={() => window.print()}>Download / Print PDF</button>
            {role === 'PATIENT' && <button className="btn" onClick={orderMedicines}>Order Medicines</button>}
            {(role === 'DOCTOR' || role === 'ADMIN') && <Link className="btn" to={`/prescriptions/${rx.id}/edit`}>Edit</Link>}
          </PageTitle>
          <div className="card space-y-3">
            <div>
              <p className="text-lg font-bold text-brand">+ MediCare</p>
              <p className="font-semibold">Rx — {rx.doctor.user.name}, {rx.doctor.qualifications}</p>
              <p className="text-sm text-slate-500">
                Patient: {rx.patient.user.name} • {rx.patient.age ?? '-'} yrs {rx.patient.gender?.[0]} • {date(rx.appointment.appointmentDate)}
              </p>
            </div>
            <Table head={['Medicine', 'Dose', 'Frequency', 'Duration', 'Qty']}>
              {rx.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.medicine.name}</td>
                  <td>{i.dose}</td>
                  <td>{i.frequency}</td>
                  <td>{i.duration} days</td>
                  <td>{i.quantity}</td>
                </tr>
              ))}
            </Table>
            <p className="text-sm"><b>Advice:</b> {rx.notes || '-'}</p>
            <p className="pt-8 text-right text-sm text-slate-500">{rx.doctor.user.name}<br />Doctor signature & digital seal (simulated)</p>
          </div>
        </>
      )}
    </State>
  );
}
