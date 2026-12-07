import { useState } from 'react';

// Filter values plus page number. Changing any filter goes back to page 1.
export default function useFilters(initial = {}) {
  const [filters, setFilters] = useState({ page: 1, ...initial });
  const set = (name) => (value) => setFilters((f) => ({ ...f, [name]: value, page: 1 }));
  const setPage = (page) => setFilters((f) => ({ ...f, page }));
  // Empty values are not sent to the API
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
  return { filters, params, set, setPage };
}
