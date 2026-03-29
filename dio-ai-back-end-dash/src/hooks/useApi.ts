import { useState, useEffect, useCallback } from 'react';
import api, { ApiError } from '../lib/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(path: string, options?: { enabled?: boolean }) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: options?.enabled !== false,
    error: null,
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await api.get<T>(path);
      setState({ data, loading: false, error: null });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'An error occurred';
      setState({ data: null, loading: false, error: message });
    }
  }, [path]);

  useEffect(() => {
    if (options?.enabled === false) return;
    fetchData();
  }, [fetchData, options?.enabled]);

  return { ...state, refetch: fetchData };
}

export function useMutation<TInput, TOutput>(
  method: 'post' | 'put' | 'delete',
  path: string
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (body?: TInput): Promise<TOutput | null> => {
    setLoading(true);
    setError(null);
    try {
      let data: TOutput;
      if (method === 'delete') {
        data = await api.delete<TOutput>(path);
      } else {
        data = await api[method]<TOutput>(path, body);
      }
      setLoading(false);
      return data;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'An error occurred';
      setError(message);
      setLoading(false);
      return null;
    }
  }, [method, path]);

  return { mutate, loading, error };
}
