export const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// "2026-12-05" -> "5 Dec 2026" (also accepts full timestamps)
export const date = (value) => {
  if (!value) return '-';
  const d = new Date(value.length === 10 ? `${value}T00:00` : value);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// "14:30:00" -> "2:30 PM"
export const time = (value) => {
  const [h, m] = value.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const toDateString = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const PHONE_RULE = { required: 'Phone is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } };
export const EMAIL_RULE = { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } };
export const PASSWORD_RULE = {
  required: 'Password is required',
  minLength: { value: 6, message: 'At least 6 characters' },
  pattern: { value: /^(?=.*[A-Za-z])(?=.*\d)/, message: 'Use letters and numbers' },
};
export const required = (label) => ({ required: `${label} is required` });
