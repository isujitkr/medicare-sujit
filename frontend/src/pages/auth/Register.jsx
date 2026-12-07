import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { register as signUp } from '../../store/authSlice';
import { Field } from '../../components/ui';
import { EMAIL_RULE, PASSWORD_RULE, PHONE_RULE, required } from '../../utils/format';
import AuthLayout from './AuthLayout';

export default function Register() {
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const submit = async (form) => {
    const result = await dispatch(signUp(form));
    if (signUp.rejected.match(result)) toast.error(result.payload);
    else toast.success('Account created');
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Create patient account</h2>
      <p className="mb-6 text-sm text-slate-500">Doctor and staff accounts are created by the admin.</p>
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Field label="Full name" error={errors.name}>
          <input className="input" {...register('name', { ...required('Name'), minLength: { value: 2, message: 'Name is too short' } })} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" {...register('email', EMAIL_RULE)} />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input className="input" inputMode="numeric" {...register('phone', PHONE_RULE)} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" {...register('password', PASSWORD_RULE)} />
        </Field>
        <button className="btn w-full" disabled={isSubmitting}>Register</button>
      </form>
      <p className="mt-3 text-sm">
        Already registered? <Link className="link" to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
