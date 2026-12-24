import type { IsoDate } from './dates';

export type Unit = 'week' | 'month' | 'year';
export type Kind = 'expense' | 'saving' | 'contribution' | 'income';

export type Schedule = {
  every: number;
  unit: Unit;
  /** Starting point of every occurrence. */
  firstDate: IsoDate;
  /** Occurrences before this date are ignored, without changing the starting point. */
  validFrom: IsoDate | null;
  lastDate: IsoDate | null;
};

export type Movement = Schedule & {
  id: string;
  /** Debited account, or the one that receives an income. */
  accountId: string;
  /** Owner of that account, null for the joint one. */
  paidBy: string | null;
  /** Null for a private movement. */
  householdId: string | null;
  /** Version this one took over from, when the amount changed. */
  previousId: string | null;
  categoryId: string | null;
  kind: Kind;
  amountCents: number;
  /** Percent for each person. Null follows the target of the household. */
  split: Readonly<Record<string, number>> | null;
};

export type Account = {
  id: string;
  /** Set for the joint account only. */
  householdId: string | null;
};

/** First day on which this version can have an occurrence. */
export function startOf({ firstDate, validFrom }: Schedule): IsoDate {
  return validFrom && validFrom > firstDate ? validFrom : firstDate;
}
