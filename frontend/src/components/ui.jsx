export const Spinner = () => (
  <div className="flex justify-center p-10" role="status" aria-label="Loading">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-light border-t-brand" />
  </div>
);

export const Empty = ({ children = 'Nothing to show yet' }) => (
  <div className="card py-10 text-center text-sm text-slate-500">{children}</div>
);

export const ErrorBox = ({ message, onRetry }) => (
  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
    {message}
    {onRetry && (
      <button className="ml-3 cursor-pointer font-semibold underline" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

// Shows loading / error / empty states, otherwise renders children
export function State({ loading, error, reload, empty, emptyText, children }) {
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (empty) return <Empty>{emptyText}</Empty>;
  return children;
}

const COLORS = {
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  COMPLETED: 'bg-sky-100 text-sky-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-slate-200 text-slate-700',
  PENDING: 'bg-amber-100 text-amber-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  BOOKED: 'bg-amber-100 text-amber-700',
  SAMPLE_COLLECTED: 'bg-sky-100 text-sky-700',
  REPORT_READY: 'bg-emerald-100 text-emerald-700',
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
};

export const Badge = ({ value, color, children }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[color || value] || 'bg-slate-100'}`}>
    {children || value.replace('_', ' ')}
  </span>
);

export const PageTitle = ({ title, subtitle, children }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-xl font-bold text-navy">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
    </div>
    {children && <div className="no-print flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export const StatCard = ({ label, value, hint }) => (
  <div className="card">
    <p className="text-xs text-slate-500">{label}</p>
    <p className="text-2xl font-bold text-navy">{value}</p>
    {hint && <p className="text-xs text-brand">{hint}</p>}
  </div>
);

export const Avatar = ({ name }) => (
  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">
    {name.replace(/^Dr\.\s*/, '')[0]}
  </div>
);

export const Table = ({ head, children }) => (
  <div className="card overflow-x-auto p-0">
    <table className="w-full text-left text-sm">
      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
        <tr>
          {head.map((h) => (
            <th key={h} className="px-4 py-3">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 [&_td]:px-4 [&_td]:py-3">{children}</tbody>
    </table>
  </div>
);

export const Pagination = ({ data, onChange }) =>
  data?.totalPages > 1 && (
    <div className="no-print mt-4 flex items-center justify-center gap-3 text-sm">
      <button className="btn btn-outline btn-sm" disabled={data.page <= 1} onClick={() => onChange(data.page - 1)}>
        Previous
      </button>
      <span>
        Page {data.page} of {data.totalPages} ({data.total} records)
      </span>
      <button className="btn btn-outline btn-sm" disabled={data.page >= data.totalPages} onClick={() => onChange(data.page + 1)}>
        Next
      </button>
    </div>
  );

export const Field = ({ label, error, children }) => (
  <label className="block text-sm">
    <span className="mb-1 block font-medium">{label}</span>
    {children}
    {error && <span className="mt-1 block text-xs text-red-600">{error.message}</span>}
  </label>
);

export const SearchBox = ({ value, onChange, placeholder = 'Search...' }) => (
  <input className="input w-full sm:w-64" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
);

export const Select = ({ value, onChange, options, label }) => (
  <select className="input w-auto" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{label}</option>
    {options.map(([v, text]) => (
      <option key={v} value={v}>{text}</option>
    ))}
  </select>
);

export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
    <div className="card my-6 w-full max-w-xl" role="dialog" aria-label={title}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        <button className="cursor-pointer text-2xl leading-none text-slate-400" onClick={onClose} aria-label="Close">
          &times;
        </button>
      </div>
      {children}
    </div>
  </div>
);
