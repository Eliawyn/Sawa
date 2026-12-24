import { firstDay, type IsoDate, type IsoMonth } from '@/calculations/dates';

export type Locale = 'fr' | 'en';

const INTL_LOCALE: Record<Locale, string> = { fr: 'fr-BE', en: 'en-GB' };

/** Whole amounts have no decimals; the others always have two. Negative ones get a real minus. */
export function formatAmount(cents: number, locale: Locale): string {
  const digits = cents % 100 === 0 ? 0 : 2;
  const amount = new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(cents) / 100);
  return cents < 0 ? `−${amount}` : amount;
}

/** "+2 300 €" or "−20 €". */
export function formatSignedAmount(cents: number, locale: Locale): string {
  return `${cents < 0 ? '' : '+'}${formatAmount(cents, locale)}`;
}

/** What an amount field shows: "1368" or "12,50", without the currency. */
export function formatAmountInput(cents: number, locale: Locale): string {
  const digits = cents % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    useGrouping: false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(cents / 100);
}

/** Takes whole percents, as stored in the database: 50 gives "50 %" or "50%". */
export function formatPercent(percent: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(percent / 100);
}

/** "1er janvier", "2 janvier" or "1 January". */
export function formatLongDate(date: IsoDate, locale: Locale): string {
  return formatDayAndMonth(date, locale, 'long');
}

/** "1er janvier 2027" or "1 January 2027". */
export function formatFullDate(date: IsoDate, locale: Locale): string {
  return `${formatLongDate(date, locale)} ${date.slice(0, 4)}`;
}

/** "Janvier 2027" or "January 2027", for titles. */
export function formatMonthTitle(month: IsoMonth, locale: Locale): string {
  const name = formatMonthName(month, locale);
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

/** "janvier" or "January", inside a sentence. */
export function formatMonthName(month: IsoMonth, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { month: 'long', timeZone: 'UTC' }).format(
    toUtcDate(firstDay(month)),
  );
}

/** One letter per day, Monday first. */
export function weekdayInitials(locale: Locale): string[] {
  const format = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: 'short',
    timeZone: 'UTC',
  });
  // 4 January 2027 is a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    format.format(new Date(Date.UTC(2027, 0, 4 + i))).charAt(0).toUpperCase(),
  );
}

/** "1 janv." or "1 Jan". */
export function formatShortDate(date: IsoDate, locale: Locale): string {
  return formatDayAndMonth(date, locale, 'short');
}

function formatDayAndMonth(date: IsoDate, locale: Locale, month: 'long' | 'short'): string {
  const text = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month,
    timeZone: 'UTC',
  }).format(toUtcDate(date));
  // Intl never writes the French ordinal for the first of the month.
  return locale === 'fr' && month === 'long' ? text.replace(/^1(?=\s)/, '1er') : text;
}

// Built and formatted in UTC, so the day never shifts with the phone's time zone.
function toUtcDate(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}
