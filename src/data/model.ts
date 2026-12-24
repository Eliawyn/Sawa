import type { TypedBalance } from '@/calculations/forecast';
import { localDate } from '@/calculations/dates';
import type { Account, Kind, Movement as PlannedMovement, Unit } from '@/calculations/movement';
import type { Tables } from '@/lib/database.types';
import type en from '@/i18n/locales/en.json';

import type { StarterKey } from './starters';

export type DefaultCategoryKey = keyof (typeof en)['categories'];

export type Category = {
  id: string;
  /** Null while the default name is used: the app translates defaultKey. */
  name: string | null;
  defaultKey: DefaultCategoryKey | null;
  icon: string;
  color: string;
};

export type Movement = PlannedMovement & {
  /** Null for a contribution: the app builds its label. */
  name: string | null;
};

export type Reminder = { enabled: boolean; daysBefore: number };

export type AppData = {
  account: Account & { balance: TypedBalance | null };
  categories: Category[];
  /** Movements of the personal account. */
  movements: Movement[];
  /** Personal reminder settings, by movement. */
  reminders: ReadonlyMap<string, Reminder>;
  /** Reminder for what comes back every 6 months or more, unless set otherwise. */
  longReminder: Reminder;
  onboarded: boolean;
  /** Expenses ticked in the guided start without an amount. Kept on this phone. */
  toComplete: StarterKey[];
};

export function toMovement(row: Tables<'movements'>): Movement {
  return {
    id: row.id,
    accountId: row.account_id,
    paidBy: row.paid_by,
    householdId: row.household_id,
    previousId: row.previous_id,
    categoryId: row.category_id,
    name: row.name,
    kind: row.kind as Kind,
    amountCents: row.amount_cents,
    every: row.every,
    unit: row.unit as Unit,
    firstDate: row.first_date,
    validFrom: row.valid_from,
    lastDate: row.last_date,
    split: row.split as Record<string, number> | null,
  };
}

export function toCategory(row: Tables<'categories'>): Category {
  return {
    id: row.id,
    name: row.name,
    defaultKey: row.default_key as DefaultCategoryKey | null,
    icon: row.icon,
    color: row.color,
  };
}

export function toBalance(row: Tables<'accounts'>): TypedBalance | null {
  if (row.balance_cents === null || row.balance_updated_at === null) return null;
  return { cents: row.balance_cents, date: localDate(new Date(row.balance_updated_at)) };
}
