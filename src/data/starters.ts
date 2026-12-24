import type { Unit } from '@/calculations/movement';
import type en from '@/i18n/locales/en.json';

import type { DefaultCategoryKey } from './model';

export type StarterKey = keyof (typeof en)['starters'];

type Starter = { key: StarterKey; category: DefaultCategoryKey; unit: Unit };

/** Usual expenses offered by the guided start, in the order of the mockup. */
export const STARTERS: readonly Starter[] = [
  { key: 'rent', category: 'housing', unit: 'month' },
  { key: 'electricity', category: 'energy', unit: 'month' },
  { key: 'internet', category: 'telecom', unit: 'month' },
  { key: 'phone', category: 'telecom', unit: 'month' },
  { key: 'carInsurance', category: 'transport', unit: 'year' },
  { key: 'homeInsurance', category: 'housing', unit: 'year' },
  { key: 'streaming', category: 'subscriptions', unit: 'month' },
  { key: 'gym', category: 'sport', unit: 'month' },
  { key: 'healthInsurance', category: 'health', unit: 'month' },
  { key: 'savings', category: 'savings', unit: 'month' },
];

export function isStarterKey(key: unknown): key is StarterKey {
  return STARTERS.some((starter) => starter.key === key);
}
