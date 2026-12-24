import { useCallback, useEffect, useState } from 'react';

import { errorKey, type ErrorKey } from '@/lib/error-message';
import { supabase } from '@/lib/supabase';

type Profile = { displayName: string };
type ProfileState =
  | { status: 'loading' }
  | { status: 'error'; error: ErrorKey }
  | { status: 'ready'; profile: Profile };

export function useProfile(userId: string) {
  const [state, setState] = useState<ProfileState>({ status: 'loading' });

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .single();
    if (error) setState({ status: 'error', error: errorKey(error) });
    else setState({ status: 'ready', profile: { displayName: data.display_name } });
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  function retry() {
    setState({ status: 'loading' });
    void load();
  }

  async function saveName(displayName: string) {
    // Reading the row back makes a silent refusal an error.
    const { data, error } = await supabase
      .from('profiles')
      .update({ display_name: displayName })
      .eq('id', userId)
      .select('display_name')
      .single();
    if (error) throw error;
    setState({ status: 'ready', profile: { displayName: data.display_name } });
  }

  return { state, retry, saveName };
}
