import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../utils/formatters';

// A small data-fetching hook: loading, error, data and reload in one place.
// Data is refetched whenever the fetcher or dependencies change, and the result of a stale request is ignored.
export default function useApiData(fetcher, dependencies = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const requestCounter = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => {
    const requestId = ++requestCounter.current;
    setState((previous) => ({ ...previous, loading: true, error: '' }));

    fetcher()
      .then((response) => {
        if (requestId === requestCounter.current) setState({ data: response, loading: false, error: '' });
      })
      .catch((error) => {
        if (requestId === requestCounter.current) {
          setState((previous) => ({ ...previous, loading: false, error: getErrorMessage(error) }));
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
