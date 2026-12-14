import { useState, useEffect, useCallback } from 'react';
import { resolveApiUrl } from '../utils/url';

export function useApiResource(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    const resolvedUrl = resolveApiUrl(url);
    if (!resolvedUrl) return;
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const res = await fetch(resolvedUrl, { headers: { Accept: 'application/json' } });
      if (res.status === 404) {
        setNotFound(true);
        setData(null);
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || `Request failed (${res.status})`);
      }
      setData(json.data);
    } catch (err) {
      setError(err.message || 'Unable to load content from the server.');
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, notFound, reload: load };
}
