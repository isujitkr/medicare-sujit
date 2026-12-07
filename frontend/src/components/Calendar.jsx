import { WEEKDAYS } from '../utils/format';

const STYLES = {
  available: 'bg-white border-slate-200 cursor-pointer hover:border-brand',
  full: 'bg-amber-100 border-amber-200',
  off: 'text-slate-300 border-transparent',
  past: 'text-slate-300 border-transparent',
};

// days: [{ date, status }] for one month, from the API
export default function Calendar({ month, days, selected, onSelect, onMonth, canGoBack }) {
  const [year, m] = month.split('-').map(Number);
  const blanks = (new Date(year, m - 1, 1).getDay() + 6) % 7; // week starts on Monday
  const title = new Date(year, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const shift = (delta) => {
    const d = new Date(year, m - 1 + delta, 1);
    onMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button className="btn btn-outline btn-sm" disabled={!canGoBack} onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <b>{title}</b>
        <button className="btn btn-outline btn-sm" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {[...WEEKDAYS.slice(1), 'Sun'].map((d) => <span key={d} className="text-xs font-semibold text-slate-500">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {days.map((day) => (
          <button
            key={day.date}
            disabled={day.status !== 'available'}
            onClick={() => onSelect(day.date)}
            className={`aspect-square rounded-full border ${selected === day.date ? 'border-brand bg-brand text-white' : STYLES[day.status]}`}
          >
            {Number(day.date.slice(8))}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">● Selected &nbsp; <span className="text-amber-500">●</span> Fully booked &nbsp; ○ Available (grey = past or weekly off)</p>
    </div>
  );
}
