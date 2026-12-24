import {
  addDays,
  firstDay,
  lastDay,
  maxDate,
  monthOf,
  shiftMonth,
  dayOfMonth,
  type IsoDate,
  type IsoMonth,
} from './dates';
import type { Account, Movement } from './movement';
import { occurrencesBetween } from './occurrences';

/** One due date on one account. Positive when the money comes in. */
export type Entry<M extends Movement = Movement> = { date: IsoDate; cents: number; movement: M };

/** Everything planned on an account, by date. On a same day, outgoing amounts come first. */
export function entriesBetween<M extends Movement>(
  movements: readonly M[],
  account: Account,
  from: IsoDate,
  to: IsoDate,
): Entry<M>[] {
  return movements
    .flatMap((movement) => {
      const sign = signOn(movement, account);
      if (sign === 0) return [];
      return occurrencesBetween(movement, from, to).map((date) => ({
        date,
        cents: sign * movement.amountCents,
        movement,
      }));
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        Number(a.cents > 0) - Number(b.cents > 0),
    );
}

/** A contribution leaves a personal account and enters the joint one. */
function signOn(movement: Movement, account: Account): -1 | 0 | 1 {
  if (movement.accountId === account.id) return movement.kind === 'income' ? 1 : -1;
  const entersJoint =
    movement.kind === 'contribution' &&
    account.householdId !== null &&
    movement.householdId === account.householdId;
  return entersJoint ? 1 : 0;
}

export type Totals = { income: number; outgoing: number; leftToLiveOn: number };

export function totals(entries: readonly Entry[]): Totals {
  let income = 0;
  let outgoing = 0;
  for (const { cents } of entries) {
    if (cents > 0) income += cents;
    else outgoing -= cents;
  }
  return { income, outgoing, leftToLiveOn: income - outgoing };
}

export type Need = {
  /** What avoids going below zero on any day of the period. */
  needed: number;
  /** Day with the lowest balance, null when nothing is planned. */
  lowestDate: IsoDate | null;
  /** First income on or after that day: the money has to last until then. */
  nextIncomeDate: IsoDate | null;
};

export function computeNeed(entries: readonly Entry[]): Need {
  let running = 0;
  let lowest = Infinity;
  let lowestDate: IsoDate | null = null;
  for (const { cents, date } of entries) {
    running += cents;
    if (running <= lowest) {
      lowest = running;
      lowestDate = date;
    }
  }
  const nextIncome = entries.find(
    ({ cents, date }) => cents > 0 && lowestDate !== null && date >= lowestDate,
  );
  return {
    needed: Math.max(0, lowestDate === null ? 0 : -lowest),
    lowestDate,
    nextIncomeDate: nextIncome?.date ?? null,
  };
}

export type BalanceOutlook = {
  opening: number;
  shortfall: number;
  closing: number;
  lowest: number;
};

export function computeOutlook(entries: readonly Entry[], opening: number): BalanceOutlook {
  let running = opening;
  let lowest = opening;
  for (const { cents } of entries) {
    running += cents;
    lowest = Math.min(lowest, running);
  }
  const shortfall = Math.max(0, computeNeed(entries).needed - opening);
  return { opening, shortfall, closing: running, lowest };
}

export type TypedBalance = { cents: number; date: IsoDate };

export type MonthForecast = Need & {
  month: IsoMonth;
  /** Day the figure applies to: the 1st, or today once the month has started. */
  from: IsoDate;
  /** False once nothing more goes out before the end of the month. */
  outgoingLeft: boolean;
  /** Totals of the whole month, whatever the day. */
  totals: Totals;
  /** Null until a balance is typed in. */
  balance: (BalanceOutlook & { projected: boolean }) | null;
};

/**
 * What an account needs for a month that is not over.
 *
 * The balance typed in is carried forward to the starting day with everything planned in between.
 * On the day it was typed in, we cannot know what the bank already counted. To be safe, that
 * day's outgoing amounts are still to come and its income is already in the balance.
 */
export function forecastMonth(input: {
  movements: readonly Movement[];
  account: Account;
  month: IsoMonth;
  today: IsoDate;
  balance: TypedBalance | null;
}): MonthForecast {
  const { movements, account, month, today, balance } = input;
  const from = maxDate(firstDay(month), today);
  const to = lastDay(month);
  const stillToCome = ({ date, cents }: Entry) => !(balance && cents > 0 && date === balance.date);

  const entries = entriesBetween(movements, account, from, to).filter(stillToCome);

  let outlook: MonthForecast['balance'] = null;
  if (balance) {
    const before =
      balance.date < from
        ? entriesBetween(movements, account, balance.date, addDays(from, -1)).filter(stillToCome)
        : [];
    const opening = before.reduce((sum, { cents }) => sum + cents, balance.cents);
    outlook = { ...computeOutlook(entries, opening), projected: before.length > 0 };
  }

  return {
    month,
    from,
    ...computeNeed(entries),
    outgoingLeft: entries.some(({ cents }) => cents < 0),
    totals: totals(entriesBetween(movements, account, firstDay(month), to)),
    balance: outlook,
  };
}

/** From this day on, the coming month matters more than the end of the current one. */
const COMING_MONTH_FROM_DAY = 20;

export function monthToPrepare(today: IsoDate): IsoMonth {
  const month = monthOf(today);
  return dayOfMonth(today) >= COMING_MONTH_FROM_DAY ? shiftMonth(month, 1) : month;
}
