import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import type { RequestState } from '../types';

interface KeyedState<T> {
  key: string;
  state: RequestState<T>;
}

export function useRequest<T>(fetcher: () => Promise<T>, deps: readonly unknown[]) {
  const [reloadKey, setReloadKey] = useState(0);
  const key = JSON.stringify([...deps, reloadKey]);
  const [result, setResult] = useState<KeyedState<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => !cancelled && setResult({ key, state: { status: 'success', data } }))
      .catch((e: unknown) => !cancelled && setResult({ key, state: { status: 'error', error: getErrorMessage(e) } }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // пока нет ответа для key запрос в процессе
  const state: RequestState<T> = result && result.key === key ? result.state : { status: 'loading' };

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const setState = useCallback((next: RequestState<T>) => setResult({ key, state: next }), [key]);

  return { state, reload, setState };
}

export function useMutation<TArgs extends unknown[], TResult>(action: (...args: TArgs) => Promise<TResult>) {
  const [state, setState] = useState<RequestState<TResult>>({ status: 'idle' });

  const run = async (...args: TArgs): Promise<TResult | undefined> => {
    setState({ status: 'loading' });
    try {
      const data = await action(...args);
      setState({ status: 'success', data });
      return data;
    } catch (e: unknown) {
      setState({ status: 'error', error: getErrorMessage(e) });
      return undefined;
    }
  };

  return { state, run };
}
