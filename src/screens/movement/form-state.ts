import { addDays, maxDate, type IsoDate } from '@/calculations/dates';
import { startOf, type Unit } from '@/calculations/movement';
import { anchorBefore, nextOccurrence, previousOccurrence } from '@/calculations/occurrences';
import type { MovementDraft } from '@/data/api';
import type { Movement } from '@/data/model';

export type Frequency = 'week' | 'month' | 'quarter' | 'half' | 'year';

export const FREQUENCIES: Record<Frequency, { every: number; unit: Unit }> = {
  week: { every: 1, unit: 'week' },
  month: { every: 1, unit: 'month' },
  quarter: { every: 3, unit: 'month' },
  half: { every: 6, unit: 'month' },
  year: { every: 1, unit: 'year' },
};

/** Null for a frequency that the form does not offer. */
export function frequencyOf({ every, unit }: { every: number; unit: Unit }): Frequency | null {
  const found = Object.entries(FREQUENCIES).find(
    ([, value]) => value.every === every && value.unit === unit,
  );
  return (found?.[0] as Frequency | undefined) ?? null;
}

type NewSchedule = Pick<MovementDraft, 'every' | 'unit' | 'firstDate'> & {
  validFrom: IsoDate | null;
};

/** The date shown when editing: the next one, or the last one once the movement has ended. */
export function shownDate(movement: Movement, today: IsoDate): IsoDate {
  return (
    nextOccurrence(movement, today) ?? previousOccurrence(movement, today) ?? movement.firstDate
  );
}

/** Schedule after an edit. The dates already past stay as they were as much as possible. */
export function editSchedule(
  movement: Movement,
  next: { every: number; unit: Unit; date: IsoDate },
  today: IsoDate,
): NewSchedule {
  const { every, unit, firstDate, validFrom } = movement;
  const unchanged =
    every === next.every && unit === next.unit && next.date === shownDate(movement, today);
  if (unchanged) return { every, unit, firstDate, validFrom };
  return {
    every: next.every,
    unit: next.unit,
    firstDate: anchorBefore(next.date, next, startOf(movement)),
    // The new date must not be hidden by the day the amount changed.
    validFrom: validFrom && next.date < validFrom ? next.date : validFrom,
  };
}

const COMING_DATES = 3;

/** Due dates from which an amount can change: the last one, then the next ones. */
export function changeDates(
  schedule: NewSchedule & { lastDate: IsoDate | null },
  today: IsoDate,
): IsoDate[] {
  const start = startOf(schedule);
  const dates: IsoDate[] = [];
  const last = previousOccurrence(schedule, today);
  // The very first date is not a change: it is a correction.
  if (last && last > start) dates.push(last);
  let from = maxDate(today, addDays(start, 1));
  for (let i = 0; i < COMING_DATES; i++) {
    const date = nextOccurrence(schedule, from);
    if (!date) break;
    dates.push(date);
    from = addDays(date, 1);
  }
  return dates;
}
