import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import useAction from '../../hooks/useAction';
import api from '../../api/client';
import { setUser } from '../../store/authSlice';
import { DoctorFields, PatientFields, toBody, toFormValues } from '../../components/ProfileFields';
import { Field, PageTitle } from '../../components/ui';
import { PASSWORD_RULE, PHONE_RULE, required } from '../../utils/format';

function DetailsForm() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const { run } = useAction();
  const isDoctor = user.role === 'DOCTOR';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: toFormValues(user, user.doctor || user.patient),
  });

  const save = async (form) => {
    const result = await run(() => api.put('/auth/profile', toBody(form, isDoctor)), 'Profile updated');
    if (result) dispatch(setUser(result.data));
  };

  return (
    <form className="card grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit(save)} noValidate>
      <Field label="Name" error={errors.name}><input className="input" {...register('name', required('Name'))} /></Field>
      <Field label="Phone" error={errors.phone}><input className="input" {...register('phone', PHONE_RULE)} /></Field>
      <Field label="Email (cannot be changed)"><input className="input bg-slate-100" value={user.email} readOnly /></Field>
      {isDoctor && <DoctorFields register={register} errors={errors} />}
      {user.role === 'PATIENT' && <PatientFields register={register} errors={errors} />}
      <button className="btn sm:col-span-2" disabled={isSubmitting}>Save changes</button>
    </form>
  );
}

function PasswordForm() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const { run } = useAction();

  const save = async (form) => {
    if (await run(() => api.put('/auth/password', form), 'Password changed')) reset();
  };

  return (
    <form className="card grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit(save)} noValidate>
      <Field label="Current password" error={errors.currentPassword}>
        <input className="input" type="password" {...register('currentPassword', required('Current password'))} />
      </Field>
      <Field label="New password" error={errors.newPassword}>
        <input className="input" type="password" {...register('newPassword', PASSWORD_RULE)} />
      </Field>
      <button className="btn sm:col-span-2" disabled={isSubmitting}>Change password</button>
    </form>
  );
}

export default function Profile() {
  return (
    <div className="space-y-4">
      <PageTitle title="Profile & Settings" />
      <DetailsForm />
      <h2 className="font-bold">Change password</h2>
      <PasswordForm />
    </div>
  );
}
