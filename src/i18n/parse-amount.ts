/** €10,000,000: well above any fixed expense, and still a valid integer in the database. */
const MAX_CENTS = 1_000_000_000;

/**
 * Reads what a person typed in an amount field, in cents. Accepts a comma or a dot whatever the
 * language. Returns null when it is not an amount.
 */
export function parseAmount(text: string): number | null {
  const compact = text.replace(/[\s\u00a0\u202f€]/g, '').replace('−', '-');
  const match = /^(-?)([\d.,]+)$/.exec(compact);
  if (!match) return null;
  const [, sign, digits] = match;

  // One or two digits after the last separator are cents; three are a group of thousands.
  const parts = /^(.*?)(?:[.,](\d{0,2}))?$/.exec(digits);
  const whole = parts?.[1] ?? '';
  const cents = parts?.[2] ?? '';
  if (!/^\d*$/.test(whole) && !/^\d{1,3}([.,]\d{3})+$/.test(whole)) return null;
  const wholeDigits = whole.replace(/[.,]/g, '');
  if (!wholeDigits && !cents) return null;

  const value = Number(wholeDigits) * 100 + Number(cents.padEnd(2, '0'));
  if (value > MAX_CENTS) return null;
  return sign && value ? -value : value;
}
