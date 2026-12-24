import { formatDateInput, parseDateInput, readLine } from './form';

const TODAY = '2026-12-24';

test('the slash is added while typing, and can be erased', () => {
  expect(formatDateInput('20', 'year')).toBe('20');
  expect(formatDateInput('200', 'year')).toBe('20/0');
  expect(formatDateInput('20/01', 'year')).toBe('20/01');
  expect(formatDateInput('20/', 'year')).toBe('20');
  expect(formatDateInput('5/', 'year')).toBe('05/');
  expect(formatDateInput('271', 'month')).toBe('27');
});

test('dates', () => {
  expect(parseDateInput('1', 'month', TODAY)).toBe('2026-12-01');
  expect(parseDateInput('20/01', 'year', TODAY)).toBe('2027-01-20');
  for (const text of ['', '0', '32']) expect(parseDateInput(text, 'month', TODAY)).toBeNull();
  for (const text of ['20', '31/02', '1/13']) expect(parseDateInput(text, 'year', TODAY)).toBeNull();
});

test('a line without an amount waits, one without a date is not accepted', () => {
  expect(readLine({ amount: '', date: '5' }, 'month', TODAY)).toEqual({ status: 'empty' });
  expect(readLine({ amount: '0', date: '5' }, 'month', TODAY)).toEqual({ status: 'empty' });
  expect(readLine({ amount: 'x', date: '5' }, 'month', TODAY)).toMatchObject({ field: 'amount' });
  expect(readLine({ amount: '900', date: '' }, 'month', TODAY)).toMatchObject({ field: 'date' });
  expect(readLine({ amount: '900,50', date: '5' }, 'month', TODAY)).toEqual({
    status: 'ready',
    cents: 90050,
    firstDate: '2026-12-05',
  });
});
