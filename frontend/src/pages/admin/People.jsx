import { useState } from 'react';
import { useForm } from 'react-hook-form';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { DoctorFields, PatientFields, toBody, toFormValues } from '../../components/ProfileFields';
import { Badge, Field, Modal, PageTitle, Pagination, SearchBox, State, Table } from '../../components/ui';
import { date, EMAIL_RULE, money, PASSWORD_RULE, PHONE_RULE, required } from '../../utils/format';

function PersonForm({ type, person, onClose, onSaved }) {
  const isDoctor = type === 'doctors';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: person.id ? toFormValues(person.user, person) : toFormValues(),
  });
  const { run } = useAction();

  const save = async (form) => {
    const body = toBody(form, isDoctor);
    const request = () => (person.id ? api.put(`/admin/${type}/${person.id}`, body) : api.post(`/admin/${type}`, body));
    if (await run(request, 'Saved')) onSaved();
  };

  return (
    <Modal title={`${person.id ? 'Edit' : 'Add'} ${isDoctor ? 'doctor' : 'patient'}`} onClose={onClose}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit(save)} noValidate>
        <Field label="Name" error={errors.name}><input className="input" {...register('name', required('Name'))} /></Field>
        <Field label="Email" error={errors.email}><input className="input" type="email" {...register('email', EMAIL_RULE)} /></Field>
        <Field label="Phone" error={errors.phone}><input className="input" {...register('phone', PHONE_RULE)} /></Field>
        {!person.id && (
          <Field label="Password" error={errors.password}><input className="input" type="password" {...register('password', PASSWORD_RULE)} /></Field>
        )}
        {isDoctor ? <DoctorFields register={register} errors={errors} /> : <PatientFields register={register} errors={errors} />}
        <button className="btn sm:col-span-2" disabled={isSubmitting}>Save</button>
      </form>
    </Modal>
  );
}

// Admin management of doctors or patients
export default function People({ type }) {
  const isDoctor = type === 'doctors';
  const { filters, params, set, setPage } = useFilters({ q: '' });
  const list = useFetch(`/admin/${type}`, params);
  const [editing, setEditing] = useState(null);
  const { run } = useAction();

  const toggle = async (p) => {
    const isActive = !p.user.isActive;
    if (!isActive && !window.confirm(`Deactivate ${p.user.name}? History is kept.`)) return;
    if (await run(() => api.patch(`/admin/${type}/${p.id}/status`, { isActive }), isActive ? 'Activated' : 'Deactivated')) list.reload();
  };

  return (
    <>
      <PageTitle title={isDoctor ? 'Doctors' : 'Patients'}>
        <SearchBox value={filters.q} onChange={set('q')} placeholder="Search name, email, phone..." />
        <button className="btn" onClick={() => setEditing({})}>+ Add {isDoctor ? 'doctor' : 'patient'}</button>
      </PageTitle>
      <State {...list} empty={!list.data?.data.length} emptyText="No records found">
        <Table head={['Name', 'Contact', ...(isDoctor ? ['Specialization', 'Fee'] : ['Age / Blood', 'Registered']), 'Status', 'Actions']}>
          {list.data?.data.map((p) => (
            <tr key={p.id}>
              <td className="font-semibold">{p.user.name}</td>
              <td>{p.user.email}<br />{p.user.phone}</td>
              <td>{isDoctor ? p.specialization : `${p.age ?? '-'} / ${p.bloodGroup || '-'}`}</td>
              <td>{isDoctor ? money(p.consultationFee) : date(p.user.createdAt)}</td>
              <td><Badge color={p.user.isActive ? 'green' : 'red'}>{p.user.isActive ? 'Active' : 'Inactive'}</Badge></td>
              <td className="space-x-2 whitespace-nowrap">
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => toggle(p)}>{p.user.isActive ? 'Deactivate' : 'Activate'}</button>
              </td>
            </tr>
          ))}
        </Table>
      </State>
      <Pagination data={list.data} onChange={setPage} />
      {editing && <PersonForm type={type} person={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); list.reload(); }} />}
    </>
  );
}
