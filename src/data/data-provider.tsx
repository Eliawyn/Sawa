import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { localDate, type IsoDate } from '@/calculations/dates';
import { errorKey, type ErrorKey } from '@/lib/error-message';

import { fetchAppData } from './api';
import type { AppData } from './model';

type DataState =
  | { status: 'loading' }
  | { status: 'error'; error: ErrorKey }
  | { status: 'ready'; data: AppData; today: IsoDate; stale: ErrorKey | null };

type DataContextValue = {
  state: DataState;
  /** Reads everything again. Keeps what is on screen when it fails. */
  refresh: () => Promise<void>;
  retry: () => void;
};

const DataContext = createContext<DataContextValue | null>(null);

/** Everything the screens show for the signed-in person. `key` it by user. */
export function DataProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [state, setState] = useState<DataState>({ status: 'loading' });
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const request = ++latest.current;
    try {
      const data = await fetchAppData(userId);
      // A slower, older answer must not replace a newer one.
      if (request !== latest.current) return;
      setState({ status: 'ready', data, today: localDate(new Date()), stale: null });
    } catch (cause) {
      if (request !== latest.current) return;
      const error = errorKey(cause);
      setState((current) =>
        current.status === 'ready'
          ? { ...current, today: localDate(new Date()), stale: error }
          : { status: 'error', error },
      );
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
    // Coming back to the app, maybe on another day.
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  function retry() {
    setState({ status: 'loading' });
    void refresh();
  }

  return <DataContext value={{ state, refresh, retry }}>{children}</DataContext>;
}

export function useDataState(): DataContextValue {
  const value = use(DataContext);
  if (!value) throw new Error('useDataState must be used inside DataProvider');
  return value;
}

/** For screens shown once the data is there. */
export function useAppData() {
  const { state, refresh } = useDataState();
  if (state.status !== 'ready') throw new Error('useAppData needs loaded data');
  return { data: state.data, today: state.today, stale: state.stale, refresh };
}
