const ROLES = [['PATIENT', 'Patient'], ['DOCTOR', 'Doctor'], ['ADMIN', 'Admin'], ['PHARMACIST', 'Pharmacist']];

export default function AuthLayout({ role, onRole, children }) {
  return (
    <div className="min-h-screen bg-white md:flex">
      <div className="bg-brand p-8 text-white md:w-2/5">
        <h1 className="text-2xl font-bold">+ MediCare</h1>
        <p className="mt-3 text-xl font-semibold">Your health, organised.</p>
        <p className="text-sm text-brand-light">Appointments, prescriptions & medicines in one place.</p>
        {onRole && (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-1">
            {ROLES.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => onRole(value)}
                className={`flex cursor-pointer justify-between rounded-xl px-4 py-3 text-left font-semibold ${role === value ? 'bg-navy text-white' : 'bg-white text-navy'}`}
              >
                {label} <span>&gt;</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
