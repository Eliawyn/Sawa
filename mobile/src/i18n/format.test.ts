import examples from '../../../docs/calculation-examples.json';
import {
  formatAmount,
  formatLongDate,
  formatPercent,
  formatShortDate,
  type Locale,
} from './format';

// Intl uses non-breaking spaces in French.
const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');

describe('documented examples', () => {
  test.each(examples.formatting)('$locale: $text', ({ locale, cents, date, text }) => {
    const result =
      cents !== undefined
        ? formatAmount(cents, locale as Locale)
        : formatLongDate(date!, locale as Locale);
    expect(plain(result)).toBe(text);
  });
});

test('amounts: zero, negative, and cents with a trailing zero', () => {
  expect(plain(formatAmount(0, 'fr'))).toBe('0 €');
  expect(plain(formatAmount(110050, 'fr'))).toBe('1 100,50 €');
  expect(formatAmount(-21800, 'en')).toBe('-€218');
});

test('percentages', () => {
  expect(plain(formatPercent(50, 'fr'))).toBe('50 %');
  expect(formatPercent(50, 'en')).toBe('50%');
});

test('only the first of the month is an ordinal in French', () => {
  expect(formatLongDate('2027-01-02', 'fr')).toBe('2 janvier');
  expect(formatLongDate('2027-01-11', 'fr')).toBe('11 janvier');
});

test('short dates', () => {
  expect(formatShortDate('2027-01-01', 'fr')).toBe('1 janv.');
  expect(formatShortDate('2027-01-01', 'en')).toBe('1 Jan');
});
