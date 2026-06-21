import { useEffect, useState } from 'react';

/** Minimal async-data hook for the mock services (Fan app has no React Query). */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): { data?: T; loading: boolean } {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void fn().then((r) => {
      if (alive) {
        setData(r);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading };
}
