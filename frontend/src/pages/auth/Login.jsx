import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { login } from '../../store/authSlice';
import { Field } from '../../components/ui';
import { EMAIL_RULE, required } from '../../utils/format';
import AuthLayout from './AuthLayout';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { role: 'PATIENT' },
  });

  const submit = async (form) => {
    const result = await dispatch(login(form));
    if (login.rejected.match(result)) return toast.error(result.payload);
    // Go back to the page that asked for login, otherwise the role dashboard
    navigate(location.state?.from || '/', { replace: true });
  };

  return (
    <AuthLayout role={watch('role')} onRole={(role) => setValue('role', role)}>
      <h2 className="text-2xl font-bold">Welcome back</h2>
      <p className="mb-6 text-sm text-slate-500">Sign in to continue to MediCare</p>
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Field label="Email address" error={errors.email}>
          <input className="input" type="email" placeholder="you@example.com" {...register('email', EMAIL_RULE)} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" {...register('password', required('Password'))} />
        </Field>
        <Field label="Role">
          <select className="input" {...register('role')}>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
            <option value="ADMIN">Admin</option>
            <option value="PHARMACIST">Pharmacist</option>
          </select>
        </Field>
        <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className="mt-3 flex justify-between text-sm">
        <button className="link cursor-pointer" onClick={() => toast('Password reset is not available. Contact the admin.')}>
          Forgot password?
        </button>
        <Link className="link" to="/register">Register</Link>
      </div>
      <div className="mt-6 rounded-lg bg-teal-50 p-3 text-xs text-slate-600">
        <b className="text-brand">Demo accounts (seed data)</b>
        <p>admin@medicare.in / admin123</p>
        <p>dr.rao@medicare.in / doctor123</p>
        <p>priya@medicare.in / patient123</p>
        <p>pharma@medicare.in / pharma123</p>
      </div>
    </AuthLayout> 
  );
}
