export type Locale = 'fr' | 'en';

/** A date without a time, such as "2027-01-31". */
export type IsoDate = string;

const INTL_LOCALE: Record<Locale, string> = { fr: 'fr-BE', en: 'en-GB' };

/** Whole amounts have no decimals; the others always have two. */
export function formatAmount(cents: number, locale: Locale): string {
  const digits = cents % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency: 'EUR',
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
