import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { useLanguage } from '@/i18n/language-provider';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { supabase } from '@/lib/supabase';

type SessionState =
  | { status: 'loading' }
  // The saved session could not be refreshed, usually because there is no network.
  | { status: 'error'; error: ErrorKey }
  | { status: 'signedOut' }
  | { status: 'signedIn'; session: Session };

type SessionContextValue = { state: SessionState; retry: () => void };

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });
  const { locale } = useLanguage();

  const load = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (data.session) setState({ status: 'signedIn', session: data.session });
    else if (error?.name === 'AuthRetryableFetchError') {
      setState({ status: 'error', error: errorKey(error) });
    } else setState({ status: 'signedOut' });
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) setState({ status: 'signedIn', session });
      else if (event === 'SIGNED_OUT') setState({ status: 'signedOut' });
      // INITIAL_SESSION without a session also happens offline: load() tells them apart.
    });
    void load();
    return () => data.subscription.unsubscribe();
  }, [load]);

  const userId = state.status === 'signedIn' ? state.session.user.id : null;
  useEffect(() => {
    if (userId) void saveLocale(userId, locale);
  }, [userId, locale]);

  function retry() {
    setState({ status: 'loading' });
    void load();
  }

  return <SessionContext value={{ state, retry }}>{children}</SessionContext>;
}

/** The server writes notifications in the language shown by the app. */
async function saveLocale(userId: string, locale: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ locale })
    .eq('id', userId)
    .neq('locale', locale);
  // Not worth interrupting anyone: it runs again at the next launch.
  if (error) console.warn('Could not save the language', error.message);
}

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}

/** For screens that only exist while someone is signed in. */
export function useUserId(): string {
  const { state } = useSession();
  // Screens stay on screen for a moment after signing out: nothing is read for an empty id.
  return state.status === 'signedIn' ? state.session.user.id : '';
}
