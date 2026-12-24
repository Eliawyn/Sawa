import { i18n, resolveLocale } from '.';

test('the phone language decides until the person chooses', () => {
  expect(resolveLocale('auto', 'fr')).toBe('fr');
  expect(resolveLocale('auto', 'en')).toBe('en');
  expect(resolveLocale('auto', 'nl')).toBe('en');
  expect(resolveLocale('auto', null)).toBe('en');
  expect(resolveLocale('en', 'fr')).toBe('en');
  expect(resolveLocale('fr', 'nl')).toBe('fr');
});

test('days of the month use the ordinals of each language', () => {
  const day = (lng: string, count: number) => i18n.t('common.onDay', { lng, count, ordinal: true });
  expect([1, 5, 20].map((n) => day('fr', n))).toEqual(['le 1er', 'le 5', 'le 20']);
  expect([1, 2, 3, 5, 11, 22].map((n) => day('en', n))).toEqual([
    'the 1st',
    'the 2nd',
    'the 3rd',
    'the 5th',
    'the 11th',
    'the 22nd',
  ]);
});
