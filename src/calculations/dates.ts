/** A date without a time, such as "2027-01-31". Two of them compare correctly as strings. */
export type IsoDate = string;

/** A month, such as "2027-01". */
export type IsoMonth = string;

const DAY_MS = 24 * 60 * 60 * 1000;

// Always UTC: a day never shifts with the time zone or with daylight saving time.
function toMs(date: IsoDate): number {
  const [year, month, day] = parts(date);
  return Date.UTC(year, month - 1, day);
}

function parts(date: IsoDate): [number, number, number] {
  const [year, month, day] = date.split('-').map(Number);
  return [year, month, day];
}

export function isoDate(year: number, month: number, day: number): IsoDate {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Month 1 is January. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toMs(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Keeps the day when the month has it, otherwise takes the last day: 31 January + 1 = 28 February. */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const [year, month, day] = parts(date);
  const index = year * 12 + (month - 1) + months;
  const newYear = Math.floor(index / 12);
  const newMonth = index - newYear * 12 + 1;
  return isoDate(newYear, newMonth, Math.min(day, daysInMonth(newYear, newMonth)));
}

/** Days from one date to a later one. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toMs(to) - toMs(from)) / DAY_MS);
}

/** Calendar months from one date to another, ignoring the days. */
export function monthsBetween(from: IsoDate, to: IsoDate): number {
  const [fromYear, fromMonth] = parts(from);
  const [toYear, toMonth] = parts(to);
  return (toYear - fromYear) * 12 + (toMonth - fromMonth);
}

export function dayOfMonth(date: IsoDate): number {
  return parts(date)[2];
}

/** 0 is Monday, 6 is Sunday. */
export function weekday(date: IsoDate): number {
  return (new Date(toMs(date)).getUTCDay() + 6) % 7;
}

export function monthOf(date: IsoDate): IsoMonth {
  return date.slice(0, 7);
}

export function firstDay(month: IsoMonth): IsoDate {
  return `${month}-01`;
}

export function lastDay(month: IsoMonth): IsoDate {
  const [year, number] = month.split('-').map(Number);
  return isoDate(year, number, daysInMonth(year, number));
}

export function shiftMonth(month: IsoMonth, months: number): IsoMonth {
  return monthOf(addMonths(firstDay(month), months));
}

/** The day shown by the phone's own clock at that moment. */
export function localDate(moment: Date): IsoDate {
  return isoDate(moment.getFullYear(), moment.getMonth() + 1, moment.getDate());
}

export function maxDate(a: IsoDate, b: IsoDate): IsoDate {
  return a > b ? a : b;
}

export function minDate(a: IsoDate, b: IsoDate): IsoDate {
  return a < b ? a : b;
}
