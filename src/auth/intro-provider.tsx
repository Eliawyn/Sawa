import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'introSeen';

const IntroContext = createContext<{ seen: boolean; markSeen: () => void } | null>(null);

/** Remembers on this phone that the intro was seen or skipped. */
export function IntroProvider({ children }: { children: ReactNode }) {
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setSeen(stored === 'true'))
      .catch(() => setSeen(false));
  }, []);

  function markSeen() {
    setSeen(true);
    AsyncStorage.setItem(STORAGE_KEY, 'true').catch(console.warn);
  }

  if (seen === null) return null;
  return <IntroContext value={{ seen, markSeen }}>{children}</IntroContext>;
}

export function useIntro() {
  const value = use(IntroContext);
  if (!value) throw new Error('useIntro must be used inside IntroProvider');
  return value;
}
