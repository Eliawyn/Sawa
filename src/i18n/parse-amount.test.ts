import { parseAmount } from './parse-amount';

test.each([
  ['12', 1200],
  ['12,5', 1250],
  ['12.50', 1250],
  ['12,', 1200],
  [',50', 50],
  ['1 368 €', 136800],
  ['1\u202f368,05', 136805],
  ['1,368', 136800],
  ['1.368,50', 136850],
  ['1,368.50', 136850],
  ['-20', -2000],
  ['0', 0],
])('%s', (text, cents) => {
  expect(parseAmount(text)).toBe(cents);
});

test.each(['', ' ', ',', 'abc', '12a', '1,2,3', '1.36.80', '--5', '99999999999'])(
  'refuses "%s"',
  (text) => {
    expect(parseAmount(text)).toBeNull();
  },
);
