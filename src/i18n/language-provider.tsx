import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocales } from 'expo-localization';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

import { i18n, resolveLocale, type LanguageChoice } from '.';
import type { Locale } from './format';

const STORAGE_KEY = 'language';

type Language = {
  /** Language on screen. */
  locale: Locale;
  /** What the person picked in the profile. */
  choice: LanguageChoice;
  setChoice: (choice: LanguageChoice) => void;
};

const LanguageContext = createContext<Language | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const phoneLanguage = useLocales()[0]?.languageCode ?? null;
  const [choice, setChoiceState] = useState<LanguageChoice | null>(null);
  const [shownLocale, setShownLocale] = useState<Locale | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setChoiceState(stored === 'fr' || stored === 'en' ? stored : 'auto'))
      .catch(() => setChoiceState('auto'));
  }, []);

  const locale = choice && resolveLocale(choice, phoneLanguage);

  useEffect(() => {
    if (!locale) return;
    void i18n.changeLanguage(locale).then(() => setShownLocale(locale));
  }, [locale]);

  function setChoice(next: LanguageChoice) {
    setChoiceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(console.warn);
  }

  // The splash screen is still visible: avoids a flash in the wrong language.
  if (!choice || !shownLocale) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <LanguageContext value={{ locale: shownLocale, choice, setChoice }}>
        {children}
      </LanguageContext>
    </I18nextProvider>
  );
}

export function useLanguage(): Language {
  const value = use(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
