import { shareOf, type Member } from './balance';
import {
  lastDay,
  minDate,
  monthOf,
  shiftMonth,
  type IsoDate,
  type IsoMonth,
} from './dates';
import { startOf, type Movement } from './movement';
import { timesPerYear } from './occurrences';

/** `createdOn` is null when unknown: the expense then counts from the start. */
export type ReviewedMovement = Movement & { createdOn: IsoDate | null };

const LONG_AGO: IsoDate = '0001-01-01';

export type Review = {
  /** Yearly cost of the person's share. The key is null for expenses without a category. */
  byCategory: Map<string | null, number>;
  total: number;
};

export type Trend = {
  /** Spread cost per month, oldest first. */
  months: { month: IsoMonth; cents: number }[];
  /** Null in the very first month. */
  comparison: { since: IsoMonth; before: number; now: number; fullYear: boolean } | null;
};

/** What each category costs a person over a year, with the amounts that apply on a day. */
export function reviewOn(
  movements: readonly ReviewedMovement[],
  me: Member,
  date: IsoDate,
): Review {
  const weighted = new Map<string | null, number>();
  for (const movement of movements) {
    const percent = myPercent(movement, me);
    if (percent === 0 || !appliesOn(movement, date)) continue;
    const yearly = movement.amountCents * timesPerYear(movement) * percent;
    weighted.set(movement.categoryId, (weighted.get(movement.categoryId) ?? 0) + yearly);
  }
  const byCategory = new Map(
    [...weighted].map(([category, value]) => [category, Math.round(value / 100)] as const),
  );
  return { byCategory, total: [...byCategory.values()].reduce((sum, cents) => sum + cents, 0) };
}

/** The last 12 months and today, compared with a year ago or with the first known month. */
export function reviewTrend(
  movements: readonly ReviewedMovement[],
  me: Member,
  today: IsoDate,
): Trend {
  const mine = movements.filter((movement) => myPercent(movement, me) > 0);
  const thisMonth = monthOf(today);
  const yearAgo = shiftMonth(thisMonth, -12);
  const firstKnown = mine.reduce<IsoMonth>((earliest, movement) => {
    const known = monthOf(knownFrom(movement));
    return known < earliest ? known : earliest;
  }, thisMonth);
  const since = firstKnown > yearAgo ? firstKnown : yearAgo;

  const yearly: { month: IsoMonth; cents: number }[] = [];
  for (let month = since; month <= thisMonth; month = shiftMonth(month, 1)) {
    const date = month === thisMonth ? today : lastDay(month);
    yearly.push({ month, cents: reviewOn(mine, me, date).total });
  }
  const comparison =
    since === thisMonth
      ? null
      : {
          since,
          before: yearly[0].cents,
          now: yearly[yearly.length - 1].cents,
          fullYear: since === yearAgo,
        };
  return {
    months: yearly.map(({ month, cents }) => ({ month, cents: Math.round(cents / 12) })),
    comparison,
  };
}

/** Contributions and income are left out: they are not costs. */
function myPercent(movement: Movement, me: Member): number {
  if (movement.kind !== 'expense' && movement.kind !== 'saving') return 0;
  if (movement.householdId === null) return movement.paidBy === me.userId ? 100 : 0;
  return shareOf(movement, me);
}

function appliesOn(movement: ReviewedMovement, date: IsoDate): boolean {
  if (movement.lastDate && movement.lastDate < date) return false;
  // A later version waits for its date. A new expense counts as soon as it is known, even when
  // its first payment is months away.
  return knownFrom(movement) <= date;
}

function knownFrom(movement: ReviewedMovement): IsoDate {
  const start = startOf(movement);
  if (movement.previousId !== null) return start;
  return movement.createdOn ? minDate(start, movement.createdOn) : LONG_AGO;
}
