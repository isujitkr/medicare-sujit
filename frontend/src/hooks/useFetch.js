import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errorMessage } from '../api/client';

// GET data with loading and error state. Pass url = null to skip.
export default function useFetch(url, params) {
  const [state, setState] = useState({ data: null, loading: Boolean(url), error: '' });
  const latest = useRef(0);
  const query = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    const id = ++latest.current; // ignore responses from older requests
    if (!url) return setState({ data: null, loading: false, error: '' });
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const { data } = await api.get(url, { params: JSON.parse(query) });
      if (id === latest.current) setState({ data, loading: false, error: '' });
    } catch (error) {
      if (id === latest.current) setState({ data: null, loading: false, error: errorMessage(error) });
    }
  }, [url, query]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}

