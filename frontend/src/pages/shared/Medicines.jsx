import { useState } from 'react';
import { useForm } from 'react-hook-form';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { Badge, Field, Modal, PageTitle, Pagination, SearchBox, Select, State, Table } from '../../components/ui';
import { date, money, required } from '../../utils/format';

const nonNegative = (label) => ({ ...required(label), min: { value: 0, message: 'Must be 0 or more' } });

function MedicineForm({ medicine, onClose, onSaved }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: medicine });
  const { run } = useAction();

  const save = async (form) => {
    const request = () => (medicine.id ? api.put(`/medicines/${medicine.id}`, form) : api.post('/medicines', form));
    if (await run(request, 'Medicine saved')) onSaved();
  };

  return (
    <Modal title={medicine.id ? 'Edit medicine' : 'Add medicine'} onClose={onClose}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit(save)} noValidate>
        <Field label="Name" error={errors.name}><input className="input" {...register('name', required('Name'))} /></Field>
        <Field label="Category" error={errors.category}><input className="input" {...register('category', required('Category'))} /></Field>
        <Field label="Price (₹)" error={errors.price}><input className="input" type="number" step="0.01" {...register('price', nonNegative('Price'))} /></Field>
        <Field label="Stock" error={errors.stock}><input className="input" type="number" {...register('stock', nonNegative('Stock'))} /></Field>
        <Field label="Expiry date" error={errors.expiryDate}><input className="input" type="date" {...register('expiryDate', required('Expiry date'))} /></Field>
        <Field label="Description"><input className="input" maxLength="255" {...register('description')} /></Field>
        <button className="btn sm:col-span-2" disabled={isSubmitting}>Save</button>
      </form>
    </Modal>
  );
}

export default function Medicines() {
  const { filters, params, set, setPage } = useFilters({ q: '', filter: '' });
  const list = useFetch('/medicines', params);
  const [editing, setEditing] = useState(null);
  const { run } = useAction();

  const toggle = async (m) => {
    if (m.isActive && !window.confirm(`Remove ${m.name}? Old records keep it.`)) return;
    const request = () => (m.isActive ? api.delete(`/medicines/${m.id}`) : api.put(`/medicines/${m.id}`, { ...m, isActive: true }));
    if (await run(request, m.isActive ? 'Medicine removed' : 'Medicine restored')) list.reload();
  };

  return (
    <>
      <PageTitle title="Medicines & Stock">
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search name or category..." />
        <Select label="All medicines" value={filters.filter} onChange={set('filter')} options={[['low', 'Low stock (< 10)'], ['out', 'Out of stock'], ['expired', 'Expired']]} />
        <button className="btn" onClick={() => setEditing({})}>+ Add medicine</button>
      </PageTitle>
      <State {...list} empty={!list.data?.data.length} emptyText="No medicines found">
        <Table head={['Name', 'Category', 'Price', 'Stock', 'Expiry', 'Alerts', 'Actions']}>
          {list.data?.data.map((m) => (
            <tr key={m.id} className={m.isActive ? '' : 'opacity-50'}>
              <td className="font-semibold">{m.name}</td>
              <td>{m.category}</td>
              <td>{money(m.price)}</td>
              <td>{m.stock}</td>
              <td className="whitespace-nowrap">{date(m.expiryDate)}</td>
              <td className="space-x-1">
                {m.stock === 0 && <Badge color="red">Out of stock</Badge>}
                {m.lowStock && <Badge color="amber">Low stock</Badge>}
                {m.expired && <Badge color="red">Expired</Badge>}
                {!m.isActive && <Badge color="red">Removed</Badge>}
              </td>
              <td className="space-x-2 whitespace-nowrap">
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(m)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => toggle(m)}>{m.isActive ? 'Remove' : 'Restore'}</button>
              </td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={list.data} onChange={setPage} />
      {editing && <MedicineForm medicine={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); list.reload(); }} />}
    </>
  );
}
