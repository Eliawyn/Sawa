import { supabase } from '@/lib/supabase';

type Row = Record<string, unknown>;
type Tables = Record<string, Row[]>;

/** Keeps the tables in memory and answers the few kinds of query the app makes. `failure` replaces every answer. */
export function fakeDatabase(tables: Tables, failure: Row | null = null): Tables {
  jest
    .spyOn(supabase, 'from')
    .mockImplementation(((name: string) => new FakeQuery(tables, name, failure)) as never);
  return tables;
}

class FakeQuery {
  private filters: ((row: Row) => boolean)[] = [];
  private action: (rows: Row[]) => Row[] = (rows) => rows;
  private window: [number, number] | null = null;
  private wantsOne = false;

  constructor(
    private readonly tables: Tables,
    private readonly name: string,
    private readonly failure: Row | null,
  ) {}

  select() {
    return this;
  }
  order() {
    return this;
  }
  eq(column: string, value: unknown) {
    return this.filter((row) => row[column] === value);
  }
  neq(column: string, value: unknown) {
    return this.filter((row) => row[column] !== value);
  }
  in(column: string, values: unknown[]) {
    return this.filter((row) => values.includes(row[column]));
  }
  range(from: number, to: number) {
    this.window = [from, to];
    return this;
  }
  single() {
    this.wantsOne = true;
    return this;
  }
  update(changes: Row) {
    this.action = (rows) => rows.map((row) => Object.assign(row, changes));
    return this;
  }
  insert(row: Row) {
    return this.upsert(row);
  }
  upsert(input: Row | Row[]) {
    const added = [input].flat().map((row) => ({ id: `new-${this.rows.length}`, ...row }));
    this.action = () => {
      const ids = added.map(({ id }) => id);
      this.rows = [...this.rows.filter((row) => !ids.includes(row.id as string)), ...added];
      return added;
    };
    return this;
  }
  delete() {
    this.action = (rows) => {
      this.rows = this.rows.filter((row) => !rows.includes(row));
      return rows;
    };
    return this;
  }

  then(resolve: (answer: unknown) => void) {
    if (this.failure) return resolve({ data: null, error: this.failure });
    const matching = this.rows.filter((row) => this.filters.every((matches) => matches(row)));
    let result = this.action(matching);
    if (this.window) result = result.slice(this.window[0], this.window[1] + 1);
    const data = this.wantsOne ? (result[0] ?? null) : result;
    const error = this.wantsOne && !data ? { code: 'PGRST116', message: 'No row' } : null;
    resolve({ data, error });
  }

  private get rows(): Row[] {
    return this.tables[this.name] ?? [];
  }
  private set rows(rows: Row[]) {
    this.tables[this.name] = rows;
  }
  private filter(matches: (row: Row) => boolean) {
    this.filters.push(matches);
    return this;
  }
}

export const USER_ID = 'user-1';

const DEFAULT_CATEGORIES = [
  ['housing', 'house', 'blue'],
  ['transport', 'car', 'orange'],
  ['energy', 'lightning', 'yellow'],
  ['telecom', 'wifi-high', 'cyan'],
  ['subscriptions', 'play-circle', 'lime'],
  ['groceries', 'basket', 'green'],
  ['sport', 'barbell', 'pink'],
  ['savings', 'piggy-bank', 'teal'],
  ['contribution', 'arrows-left-right', 'gray'],
  ['income', 'coins', 'emerald'],
  ['health', 'heartbeat', 'red'],
  ['other', 'dots-three', 'beige'],
];

/** What the database creates for a new account. */
export function newAccount({ onboarded = true } = {}): Tables {
  return {
    profiles: [
      {
        id: USER_ID,
        display_name: 'Ada',
        locale: 'fr',
        onboarded_at: onboarded ? '2026-12-01T10:00:00Z' : null,
        long_reminders: true,
        long_reminder_days: 7,
      },
    ],
    accounts: [
      { id: 'account', owner_id: USER_ID, name: null, balance_cents: null, balance_updated_at: null },
    ],
    categories: DEFAULT_CATEGORIES.map(([key, icon, color]) => ({
      id: `category-${key}`,
      owner_id: USER_ID,
      default_key: key,
      name: null,
      icon,
      color,
    })),
    movements: [],
    movement_reminders: [],
  };
}

export function movementRow(changes: Row): Row {
  return {
    account_id: 'account',
    paid_by: USER_ID,
    household_id: null,
    previous_id: null,
    category_id: 'category-other',
    kind: 'expense',
    every: 1,
    unit: 'month',
    valid_from: null,
    last_date: null,
    split: null,
    ...changes,
  };
}
