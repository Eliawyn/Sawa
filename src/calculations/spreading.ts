import { addDays, addMonths, daysBetween, type IsoDate } from './dates';
import { entriesBetween, totals } from './forecast';
import type { Account, Movement } from './movement';
import { isLessThanMonthly, nextOccurrence, timesPerYear } from './occurrences';

/** Last day of the 12 months that start on a date. */
export function endOfYearFrom(from: IsoDate): IsoDate {
  return addDays(addMonths(from, 12), -1);
}

/** Outgoing amounts of the next 12 months, per month. */
export function spreadPerMonth(
  movements: readonly Movement[],
  account: Account,
  from: IsoDate,
): number {
  const entries = entriesBetween(movements, account, from, endOfYearFrom(from));
  return Math.round(totals(entries).outgoing / 12);
}

/** Same, only for what comes back less than once a month. */
export function setAsidePerMonth(
  movements: readonly Movement[],
  account: Account,
  from: IsoDate,
): number {
  return spreadPerMonth(movements.filter(isLessThanMonthly), account, from);
}

/** What one expense costs per month, whatever its frequency. */
export function monthlyCost(
  movement: Pick<Movement, 'amountCents' | 'every' | 'unit'>,
): number {
  return Math.round((movement.amountCents * timesPerYear(movement)) / 12);
}

/** Amount × share of the cycle already elapsed: €240 for a €480 yearly bill paid 6 months ago. */
export function alreadySetAside(movement: Movement, today: IsoDate): number {
  if (!isLessThanMonthly(movement)) return 0;
  // Strictly after today: a bill due today has just been paid, and its cycle starts again.
  const next = nextOccurrence(movement, addDays(today, 1));
  if (!next) return 0;
  return Math.round(movement.amountCents * elapsedShare(movement, next, today));
}

function elapsedShare({ every, unit }: Movement, next: IsoDate, today: IsoDate): number {
  if (unit === 'week') {
    const days = every * 7;
    return Math.max(0, 1 - daysBetween(today, next) / days);
  }
  // Counted in months, then in days within the current one, so that half a year is exactly half.
  const cycle = every * (unit === 'year' ? 12 : 1);
  const start = addMonths(next, -cycle);
  if (today < start) return 0;
  let months = 0;
  while (addMonths(start, months + 1) <= today) months++;
  const monthStart = addMonths(start, months);
  const monthLength = daysBetween(monthStart, addMonths(start, months + 1));
  return (months + daysBetween(monthStart, today) / monthLength) / cycle;
}
