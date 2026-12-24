import examples from '../../docs/calculation-examples.json';
import { movement } from './example.fixture';
import type { Unit } from './movement';
import {
  anchorBefore,
  isDayOfYear,
  monthlyAnchor,
  nextOccurrence,
  occurrencesBetween,
  previousOccurrence,
  yearlyAnchor,
} from './occurrences';

test.each(examples.dates)('documented dates from $first_date', (example) => {
  const schedule = movement({
    firstDate: example.first_date,
    every: example.every,
    unit: example.unit as Unit,
  });
  const { occurrences } = example;
  expect(occurrencesBetween(schedule, example.first_date, occurrences[occurrences.length - 1])).toEqual(
    occurrences,
  );
});

test('the 29th and 30th come back after February', () => {
  const dates = (firstDate: string, year: number) =>
    occurrencesBetween(movement({ firstDate }), `${year}-02-01`, `${year}-03-31`);
  expect(dates('2027-01-29', 2027)).toEqual(['2027-02-28', '2027-03-29']);
  expect(dates('2027-01-30', 2027)).toEqual(['2027-02-28', '2027-03-30']);
  expect(dates('2027-01-30', 2028)).toEqual(['2028-02-29', '2028-03-30']);
});

test('weeks cross months, years and daylight saving time', () => {
  const weekly = movement({ firstDate: '2026-12-28', unit: 'week' });
  expect(occurrencesBetween(weekly, '2026-12-01', '2027-01-15')).toEqual([
    '2026-12-28',
    '2027-01-04',
    '2027-01-11',
  ]);
  expect(occurrencesBetween(weekly, '2027-03-22', '2027-04-05')).toEqual([
    '2027-03-22',
    '2027-03-29',
    '2027-04-05',
  ]);
  const everyTwoWeeks = movement({ firstDate: '2027-01-01', unit: 'week', every: 2 });
  expect(occurrencesBetween(everyTwoWeeks, '2027-01-02', '2027-01-31')).toEqual([
    '2027-01-15',
    '2027-01-29',
  ]);
});

test('the end date is included', () => {
  const ends = movement({ firstDate: '2027-01-05', lastDate: '2027-03-05' });
  expect(occurrencesBetween(ends, '2027-01-01', '2027-12-31')).toHaveLength(3);
  expect(nextOccurrence(ends, '2027-03-05')).toBe('2027-03-05');
  expect(nextOccurrence(ends, '2027-03-06')).toBeNull();
  expect(previousOccurrence(ends, '2027-12-31')).toBe('2027-03-05');
});

test('valid_from hides earlier dates and keeps the starting point', () => {
  const changed = movement({ firstDate: '2027-01-31', validFrom: '2027-02-28' });
  expect(occurrencesBetween(changed, '2027-01-01', '2027-04-30')).toEqual([
    '2027-02-28',
    '2027-03-31',
    '2027-04-30',
  ]);
  expect(nextOccurrence(changed, '2027-01-01')).toBe('2027-02-28');
  expect(previousOccurrence(changed, '2027-02-28')).toBeNull();
});

test('next and previous dates around the first one', () => {
  const quarterly = movement({ firstDate: '2027-01-31', every: 3 });
  expect(nextOccurrence(quarterly, '2026-06-01')).toBe('2027-01-31');
  expect(nextOccurrence(quarterly, '2027-02-01')).toBe('2027-04-30');
  expect(previousOccurrence(quarterly, '2027-01-31')).toBeNull();
  expect(previousOccurrence(quarterly, '2027-04-30')).toBe('2027-01-31');
  expect(previousOccurrence(quarterly, '2027-08-15')).toBe('2027-07-31');
});

test('moving the next date keeps the past ones', () => {
  const monthly = { every: 1, unit: 'month' } as const;
  expect(anchorBefore('2027-04-05', monthly, '2027-01-10')).toBe('2027-01-05');
  // February cannot be the starting point of the 31st.
  expect(anchorBefore('2027-03-31', monthly, '2027-02-10')).toBe('2027-03-31');
  expect(anchorBefore('2027-03-31', monthly, '2027-01-10')).toBe('2027-01-31');
  expect(anchorBefore('2027-01-05', monthly, '2027-03-01')).toBe('2027-01-05');
  expect(anchorBefore('2028-02-29', { every: 1, unit: 'year' }, '2024-02-01')).toBe('2024-02-29');
  expect(anchorBefore('2027-01-20', { every: 1, unit: 'week' }, '2027-01-08')).toBe('2027-01-06');
});

test('a day of the month starts in this month, or in the last one that has it', () => {
  expect(monthlyAnchor(1, '2026-12-24')).toBe('2026-12-01');
  expect(monthlyAnchor(27, '2026-12-24')).toBe('2026-12-27');
  expect(monthlyAnchor(31, '2027-02-10')).toBe('2027-01-31');
});

test('a day of the year', () => {
  expect(yearlyAnchor(20, 1, '2026-12-24')).toBe('2027-01-20');
  expect(yearlyAnchor(5, 12, '2026-12-24')).toBe('2026-12-05');
  expect(yearlyAnchor(29, 2, '2026-12-24')).toBe('2024-02-29');
  expect(isDayOfYear(29, 2)).toBe(true);
  expect(isDayOfYear(30, 2)).toBe(false);
  expect(isDayOfYear(1, 13)).toBe(false);
});
