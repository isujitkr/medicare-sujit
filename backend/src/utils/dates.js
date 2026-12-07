// All dates are "YYYY-MM-DD" strings and times are "HH:MM", in hospital local time (TZ).
const pad = (n) => String(n).padStart(2, '0');

const toDateString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => toDateString(new Date());

const addDays = (dateString, days) => {
  const d = new Date(`${dateString}T00:00`);
  d.setDate(d.getDate() + days);
  return toDateString(d);
};

const dayOfWeek = (dateString) => new Date(`${dateString}T00:00`).getDay();
const isPast = (date, time) => new Date(`${date}T${time.slice(0, 5)}`) <= new Date();

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

module.exports = { toDateString, today, addDays, dayOfWeek, isPast, toMinutes, fromMinutes };
