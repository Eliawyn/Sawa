// Hermes has no Intl.PluralRules: this must load before i18next.
import 'intl-pluralrules';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import type { Locale } from './format';
import en from './locales/en.json';
import fr from './locales/fr.json';

export const i18n = i18next.createInstance();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fr: { translation: fr } },
  lng: 'en',
  fallbackLng: 'en',
  // React Native does not interpret HTML.
  interpolation: { escapeValue: false },
  initAsync: false,
});

export type LanguageChoice = 'auto' | Locale;

/** French if the phone is in French, English for everything else. */
export function resolveLocale(choice: LanguageChoice, phoneLanguage: string | null): Locale {
  if (choice !== 'auto') return choice;
  return phoneLanguage === 'fr' ? 'fr' : 'en';
}
