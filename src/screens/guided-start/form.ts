import type { IsoDate } from '@/calculations/dates';
import type { Unit } from '@/calculations/movement';
import { isDayOfYear, monthlyAnchor, yearlyAnchor } from '@/calculations/occurrences';
import { parseAmount } from '@/i18n/parse-amount';

/** Digits only for a day; the slash of "20/01" is added while typing. */
export function formatDateInput(text: string, unit: Unit): string {
  const digits = text.replace(/\D/g, '');
  if (unit !== 'year') return digits.slice(0, 2);
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
  // Typed by hand after a single digit: "5/".
  return /^\d\/$/.test(text) ? `0${digits}/` : digits;
}

/** First date of an expense, from "5" for a monthly one or "20/01" for a yearly one. */
export function parseDateInput(text: string, unit: Unit, today: IsoDate): IsoDate | null {
  if (unit === 'year') {
    const match = /^(\d{1,2})\/(\d{1,2})$/.exec(text.trim());
    if (!match) return null;
    const [day, month] = [Number(match[1]), Number(match[2])];
    return isDayOfYear(day, month) ? yearlyAnchor(day, month, today) : null;
  }
  const day = Number(text.trim() || NaN);
  return Number.isInteger(day) && day >= 1 && day <= 31 ? monthlyAnchor(day, today) : null;
}

export type Line =
  /** Nothing typed yet: to complete later. */
  | { status: 'empty' }
  | { status: 'invalid'; field: 'amount' | 'date' }
  | { status: 'ready'; cents: number; firstDate: IsoDate };

export function readLine(
  { amount, date }: { amount: string; date: string },
  unit: Unit,
  today: IsoDate,
): Line {
  if (!amount.trim()) return { status: 'empty' };
  const cents = parseAmount(amount);
  if (cents === null || cents < 0) return { status: 'invalid', field: 'amount' };
  if (cents === 0) return { status: 'empty' };
  const firstDate = parseDateInput(date, unit, today);
  if (!firstDate) return { status: 'invalid', field: 'date' };
  return { status: 'ready', cents, firstDate };
}
