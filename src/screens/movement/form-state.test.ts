import { movement as example } from '@/calculations/example.fixture';
import type { Movement } from '@/data/model';

import { changeDates, editSchedule, frequencyOf, shownDate } from './form-state';

const TODAY = '2027-03-15';
const movement = (changes: Partial<Movement> = {}): Movement => ({
  ...example(),
  name: 'Rent',
  firstDate: '2027-01-10',
  ...changes,
});
const monthly = { every: 1, unit: 'month' } as const;

test('saving without touching the date keeps the starting point', () => {
  const onThe31st = movement({ firstDate: '2027-01-31', validFrom: '2027-02-01' });
  // In April the 31st is shown as the 30th: it must not become the new starting point.
  const date = shownDate(onThe31st, '2027-04-02');
  expect(date).toBe('2027-04-30');
  expect(editSchedule(onThe31st, { ...monthly, date }, '2027-04-02')).toEqual({
    ...monthly,
    firstDate: '2027-01-31',
    validFrom: '2027-02-01',
  });
});

test('another day applies to every month since the start', () => {
  expect(editSchedule(movement(), { ...monthly, date: '2027-04-05' }, TODAY).firstDate).toBe(
    '2027-01-05',
  );
});

test('a new date before the last change of amount is not hidden', () => {
  const changed = movement({ validFrom: '2027-04-10' });
  expect(editSchedule(changed, { ...monthly, date: '2027-04-05' }, TODAY).validFrom).toBe(
    '2027-04-05',
  );
});

test('an amount can change from the last due date or the next ones', () => {
  expect(changeDates(movement(), TODAY)).toEqual([
    '2027-03-10',
    '2027-04-10',
    '2027-05-10',
    '2027-06-10',
  ]);
  // Never from the first one.
  expect(changeDates(movement({ firstDate: '2027-03-10' }), TODAY)[0]).toBe('2027-04-10');
  expect(changeDates(movement({ firstDate: '2027-04-01' }), TODAY)[0]).toBe('2027-05-01');
  expect(changeDates(movement({ lastDate: '2027-01-31' }), TODAY)).toEqual([]);
});

test('an ended movement shows its last date', () => {
  expect(shownDate(movement({ lastDate: '2027-02-20' }), TODAY)).toBe('2027-02-10');
});

test('frequencies', () => {
  expect(frequencyOf({ every: 6, unit: 'month' })).toBe('half');
  expect(frequencyOf({ every: 5, unit: 'week' })).toBeNull();
});
