// Doctor and patient fields, shared by the profile page and the admin forms
import { Field } from './ui';
import { required, WEEKDAYS } from '../utils/format';

export function DoctorFields({ register, errors }) {
  return (
    <>
      <Field label="Specialization" error={errors.specialization}><input className="input" {...register('specialization', required('Specialization'))} /></Field>
      <Field label="Qualifications" error={errors.qualifications}><input className="input" {...register('qualifications', required('Qualifications'))} /></Field>
      <Field label="Experience (years)" error={errors.experienceYears}>
        <input className="input" type="number" {...register('experienceYears', { ...required('Experience'), min: { value: 0, message: 'Must be 0 or more' } })} />
      </Field>
      <Field label="Consultation fee (₹)" error={errors.consultationFee}>
        <input className="input" type="number" {...register('consultationFee', { ...required('Fee'), min: { value: 0, message: 'Must be 0 or more' } })} />
      </Field>
      <div className="text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Working days</span>
        <div className="flex flex-wrap gap-3">
          {WEEKDAYS.map((day, i) => (
            <label key={day}><input type="checkbox" value={i} {...register('days', { validate: (v) => v?.length > 0 || 'Pick at least one day' })} /> {day}</label>
          ))}
        </div>
        {errors.days && <span className="text-xs text-red-600">{errors.days.message}</span>}
      </div>
      <Field label="Start time" error={errors.start}><input className="input" type="time" {...register('start', required('Start time'))} /></Field>
      <Field label="End time" error={errors.end}>
        <input className="input" type="time" {...register('end', { ...required('End time'), validate: (v, form) => v > form.start || 'Must be after start time' })} />
      </Field>
      <Field label="Slot length">
        <select className="input" {...register('slotMinutes')}>
          {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </select>
      </Field>
      <Field label="Bio"><textarea className="input" maxLength="1000" {...register('bio')} /></Field>
    </>
  );
}

export function PatientFields({ register, errors }) {
  return (
    <>
      <Field label="Age" error={errors.age}>
        <input className="input" type="number" {...register('age', { min: { value: 0, message: 'Invalid age' }, max: { value: 120, message: 'Invalid age' } })} />
      </Field>
      <Field label="Gender">
        <select className="input" {...register('gender')}>
          <option value="">-</option>
          <option value="FEMALE">Female</option>
          <option value="MALE">Male</option>
          <option value="OTHER">Other</option>
        </select>
      </Field>
      <Field label="Blood group">
        <select className="input" {...register('bloodGroup')}>
          <option value="">-</option>
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => <option key={g}>{g}</option>)}
        </select>
      </Field>
      <Field label="Emergency contact" error={errors.emergencyContact}>
        <input className="input" {...register('emergencyContact', { pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a 10-digit mobile number' } })} />
      </Field>
      <Field label="Address"><input className="input" maxLength="255" {...register('address')} /></Field>
      <Field label="Allergies"><input className="input" maxLength="255" {...register('allergies')} /></Field>
    </>
  );
}

// API record -> form values
export const toFormValues = (user, profile = {}) => {
  const timings = profile.timings || { days: [1, 2, 3, 4, 5, 6], start: '10:00', end: '16:00', slotMinutes: 30 };
  const values = Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, v ?? '']));
  return {
    ...values,
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    days: timings.days.map(String),
    start: timings.start,
    end: timings.end,
    slotMinutes: String(timings.slotMinutes),
  };
};

// Form values -> API body
export const toBody = (form, isDoctor) => {
  const { days, start, end, slotMinutes, user, id, userId, timings, ...body } = form;
  if (isDoctor) body.timings = { days: days.map(Number), start, end, slotMinutes: Number(slotMinutes) };
  return body;
};
