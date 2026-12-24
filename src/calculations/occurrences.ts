import {
  addDays,
  addMonths,
  dayOfMonth,
  daysBetween,
  daysInMonth,
  firstDay,
  isoDate,
  maxDate,
  minDate,
  monthOf,
  monthsBetween,
  type IsoDate,
} from './dates';
import { startOf, type Schedule } from './movement';

type Frequency = Pick<Schedule, 'every' | 'unit'>;

/** The n-th occurrence, always counted from the first date so that the 31st comes back. */
export function occurrenceAt(schedule: Frequency & { firstDate: IsoDate }, n: number): IsoDate {
  const { unit, every, firstDate } = schedule;
  if (unit === 'week') return addDays(firstDate, n * every * 7);
  return addMonths(firstDate, n * every * (unit === 'year' ? 12 : 1));
}

/** Every due date from one day to another, both included. */
export function occurrencesBetween(schedule: Schedule, from: IsoDate, to: IsoDate): IsoDate[] {
  const start = maxDate(from, startOf(schedule));
  const end = schedule.lastDate ? minDate(to, schedule.lastDate) : to;
  const dates: IsoDate[] = [];
  if (start > end) return dates;
  for (let n = firstIndex(schedule, start); ; n++) {
    const date = occurrenceAt(schedule, n);
    if (date > end) return dates;
    if (date >= start) dates.push(date);
  }
}

/** First due date on or after a day, or null when the movement has ended. */
export function nextOccurrence(schedule: Schedule, from: IsoDate): IsoDate | null {
  const start = maxDate(from, startOf(schedule));
  let n = firstIndex(schedule, start);
  while (occurrenceAt(schedule, n) < start) n++;
  const date = occurrenceAt(schedule, n);
  return schedule.lastDate && date > schedule.lastDate ? null : date;
}

/** Last due date strictly before a day, or null when there is none. */
export function previousOccurrence(schedule: Schedule, before: IsoDate): IsoDate | null {
  const end = addDays(before, -1);
  let n = firstIndex(schedule, maxDate(end, schedule.firstDate)) + 1;
  while (n >= 0 && occurrenceAt(schedule, n) > end) n--;
  // The end date can rule out the most recent ones.
  while (n >= 0 && schedule.lastDate && occurrenceAt(schedule, n) > schedule.lastDate) n--;
  if (n < 0) return null;
  const date = occurrenceAt(schedule, n);
  return date < startOf(schedule) ? null : date;
}

/** An index at or just before the first occurrence on or after the date. */
function firstIndex(schedule: Schedule, date: IsoDate): number {
  const { unit, every, firstDate } = schedule;
  const steps =
    unit === 'week'
      ? daysBetween(firstDate, date) / (every * 7)
      : monthsBetween(firstDate, date) / (every * (unit === 'year' ? 12 : 1));
  return Math.max(0, Math.floor(steps));
}

/** How many times a movement comes back in a year. A year has 52 weeks here. */
export function timesPerYear({ every, unit }: Frequency): number {
  return { week: 52, month: 12, year: 1 }[unit] / every;
}

/** True for what needs money set aside: every 3 months, every year… */
export function isLessThanMonthly({ every, unit }: Frequency): boolean {
  return unit === 'week' ? every * 7 > 31 : unit === 'year' || every > 1;
}

/**
 * Moves a schedule to another next due date without losing the ones already past: returns the
 * earliest starting point, no earlier than the month `notBefore` is in, that leads to `next`.
 */
export function anchorBefore(
  next: IsoDate,
  { every, unit }: Frequency,
  notBefore: IsoDate,
): IsoDate {
  const limit = firstDay(monthOf(notBefore));
  let anchor = next;
  for (let n = 1; ; n++) {
    const candidate = occurrenceAt({ firstDate: next, every, unit }, -n);
    if (candidate < limit) return anchor;
    // A shorter month would lose the 31st: that month cannot be the starting point.
    if (unit === 'week' || dayOfMonth(candidate) === dayOfMonth(next)) anchor = candidate;
  }
}

/** Most recent date with this day of the month, in this month or before. The 31st stays the 31st. */
export function monthlyAnchor(day: number, today: IsoDate): IsoDate {
  for (let month = monthOf(today); ; month = monthOf(addMonths(firstDay(month), -1))) {
    const date = addDays(firstDay(month), day - 1);
    if (monthOf(date) === month) return date;
  }
}


/** This day of the year, this month at the earliest: a yearly bill already paid comes back next year. */
export function yearlyAnchor(day: number, month: number, today: IsoDate): IsoDate {
  const thisYear = Number(today.slice(0, 4));
  let year = isoDate(thisYear, month, 1) < firstDay(monthOf(today)) ? thisYear + 1 : thisYear;
  // 29 February starts in the last leap year, so that it comes back in the next one.
  while (day > daysInMonth(year, month) && isLeapDay(day, month)) year--;
  return isoDate(year, month, day);
}

/** Whether a day exists in a month, 29 February included. */
export function isDayOfYear(day: number, month: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= daysInMonth(2028, month);
}

function isLeapDay(day: number, month: number): boolean {
  return day === 29 && month === 2;
}
