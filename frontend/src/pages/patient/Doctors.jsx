import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useFilters from '../../hooks/useFilters';
import { Avatar, PageTitle, Pagination, SearchBox, Select, State } from '../../components/ui';
import { date, money, time } from '../../utils/format';

export default function Doctors() {
  const { filters, params, set, setPage } = useFilters({ q: '', specialization: '', sort: '', availability: '', minExperience: '', minRating: '', minFee: '', maxFee: '' });
  const [showFilters, setShowFilters] = useState(false);
  const { data, loading, error, reload } = useFetch('/doctors', params);
  const { data: specializations } = useFetch('/doctors/specializations');

  const chip = (value, label) => (
    <button
      key={label}
      onClick={() => set('specialization')(value)}
      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${filters.specialization === value ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white'}`}
    >
      {label}
    </button>
  );
  const numberFilter = (name, label) => (
    <input className="input w-36" type="number" min="0" placeholder={label} aria-label={label} value={filters[name]} onChange={(e) => set(name)(e.target.value)} />
  );

  return (
    <>
      <PageTitle title="Find Doctors" />
      <div className="mb-3 flex flex-wrap gap-2">
        <div className="min-w-60 flex-1">
          <input className="input" type="search" placeholder="Search by name, specialization or symptom..." value={filters.q} onChange={(e) => set('q')(e.target.value)} />
        </div>
        <Select label="Sort: Rating" value={filters.sort} onChange={set('sort')} options={[['fees', 'Fees: low to high'], ['experience', 'Experience'], ['name', 'Name']]} />
        <button className="btn btn-outline" onClick={() => setShowFilters(!showFilters)}>Filters {showFilters ? '▴' : '▾'}</button>
      </div>
      {showFilters && (
        <div className="card mb-3 flex flex-wrap gap-2">
          <Select label="Any availability" value={filters.availability} onChange={set('availability')} options={[['today', 'Available today'], ['tomorrow', 'Available tomorrow']]} />
          <Select label="Any rating" value={filters.minRating} onChange={set('minRating')} options={[['4.5', '4.5+ stars'], ['4.7', '4.7+ stars'], ['4.9', '4.9+ stars']]} />
          {numberFilter('minExperience', 'Min experience')}
          {numberFilter('minFee', 'Min fee')}
          {numberFilter('maxFee', 'Max fee')}
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        {chip('', 'All')}
        {specializations?.map((s) => chip(s, s))}
      </div>

      <State loading={loading} error={error} reload={reload} empty={!data?.data.length} emptyText="No doctors found">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((d) => (
            <div key={d.id} className="card">
              <div className="flex gap-3">
                <Avatar name={d.user.name} />
                <div>
                  <p className="font-bold">{d.user.name}</p>
                  <p className="text-sm font-semibold text-brand">{d.specialization}</p>
                  <p className="text-xs text-slate-500">{d.experienceYears} yrs exp • <span className="text-amber-500">★</span> {d.rating}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-600">
                Consultation: <b>{money(d.consultationFee)}</b>
                <br />
                Next slot: {d.nextSlot ? `${date(d.nextSlot.date)}, ${time(d.nextSlot.time)}` : 'None in 14 days'}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link className="btn btn-sm" to={`/doctors/${d.id}/book`}>Book Now</Link>
                <Link className="btn btn-outline btn-sm" to={`/doctors/${d.id}`}>View Profile</Link>
              </div>
            </div>
          ))}
        </div>
      </State>
      <Pagination data={data} onChange={setPage} />
    </>
  );
}
