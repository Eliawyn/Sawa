import {
  exampleMovements,
  expected,
  JOINT_ACCOUNT,
  movement,
  MY_ACCOUNT,
} from './example.fixture';
import { entriesBetween, forecastMonth, monthToPrepare, totals } from './forecast';

const JANUARY = '2027-01';

describe('documented example, on 1 January', () => {
  test.each([
    ['my account', MY_ACCOUNT, expected.january.my_account],
    ['joint account', JOINT_ACCOUNT, expected.january.joint_account],
  ])('%s', (_, account, result) => {
    // Typed in the day before: what arrives on the 1st is still to come.
    const balance = { cents: result.opening_balance, date: '2026-12-31' };
    const forecast = forecastMonth({
      movements: exampleMovements,
      account,
      month: JANUARY,
      today: '2027-01-01',
      balance,
    });
    expect(forecast.totals).toEqual({
      income: result.income,
      outgoing: result.outgoing,
      leftToLiveOn: result.income_minus_outgoing,
    });
    expect(forecast.needed).toBe(result.needed_at_month_start);
    expect(forecast.balance).toMatchObject({
      opening: result.opening_balance,
      shortfall: result.shortfall,
      closing: result.closing_balance,
      projected: false,
    });
  });

  test('lowest days and the salary to wait for', () => {
    const run = (account: typeof MY_ACCOUNT, cents: number) =>
      forecastMonth({
        movements: exampleMovements,
        account,
        month: JANUARY,
        today: '2026-12-31',
        balance: { cents, date: '2026-12-31' },
      });
    const mine = run(MY_ACCOUNT, 115000);
    expect(mine).toMatchObject({ lowestDate: '2027-01-25', nextIncomeDate: '2027-01-27' });
    expect(mine.balance?.lowest).toBe(-21800);
    const joint = run(JOINT_ACCOUNT, 30000);
    expect(joint.lowestDate).toBe('2027-01-15');
    expect(joint.balance?.lowest).toBe(30000);
  });
});

test('an empty account', () => {
  const input = {
    movements: [],
    account: MY_ACCOUNT,
    month: JANUARY,
    today: '2027-01-01',
  };
  expect(forecastMonth({ ...input, balance: null })).toMatchObject({
    needed: 0,
    lowestDate: null,
    nextIncomeDate: null,
    totals: { income: 0, outgoing: 0, leftToLiveOn: 0 },
    balance: null,
  });
  expect(
    forecastMonth({ ...input, balance: { cents: -500, date: '2027-01-01' } }).balance,
  ).toMatchObject({ shortfall: 500, closing: -500 });
});

test('on the same day, outgoing amounts come before income', () => {
  const movements = [
    movement({ kind: 'income', amountCents: 5000, firstDate: '2027-01-10' }),
    movement({ amountCents: 3000, firstDate: '2027-01-10' }),
  ];
  expect(
    forecastMonth({
      movements,
      account: MY_ACCOUNT,
      month: JANUARY,
      today: '2027-01-01',
      balance: null,
    }),
  ).toMatchObject({ needed: 3000, nextIncomeDate: '2027-01-10' });
});

describe('a balance typed in on another day', () => {
  const movements = [
    movement({ kind: 'income', amountCents: 200000, firstDate: '2026-12-27' }),
    movement({ amountCents: 90000, firstDate: '2026-12-01' }),
    movement({ amountCents: 5000, firstDate: '2026-12-28' }),
  ];
  const run = (month: string, today: string, cents: number, date: string) =>
    forecastMonth({ movements, account: MY_ACCOUNT, month, today, balance: { cents, date } });

  test('is carried forward to the coming month', () => {
    const { balance, needed } = run(JANUARY, '2026-12-24', 10000, '2026-12-24');
    expect(needed).toBe(90000);
    expect(balance).toMatchObject({ opening: 205000, shortfall: 0, projected: true });
  });

  test('ignores what was already paid this month', () => {
    const forecast = run('2026-12', '2026-12-24', 10000, '2026-12-24');
    expect(forecast.from).toBe('2026-12-24');
    expect(forecast.needed).toBe(0);
    expect(forecast.totals.outgoing).toBe(95000);
    expect(forecast.balance).toMatchObject({ opening: 10000, closing: 205000, projected: false });
  });

  test('typed on payday: the salary is in it, the expenses of the day are not', () => {
    const { balance } = run('2026-12', '2026-12-27', 210000, '2026-12-27');
    expect(balance).toMatchObject({ opening: 210000, closing: 205000 });
    const onRentDay = run(JANUARY, '2027-01-01', 90000, '2027-01-01');
    expect(onRentDay).toMatchObject({ needed: 90000 });
    expect(onRentDay.balance).toMatchObject({ shortfall: 0 });
  });

  test('stays right days later, without typing it again', () => {
    const { balance } = run(JANUARY, '2027-01-05', 10000, '2026-12-24');
    expect(balance).toMatchObject({ opening: 115000, projected: true });
  });
});

test('a change of amount applies from its date', () => {
  const movements = [
    movement({ id: 'old', amountCents: 1000, lastDate: '2027-01-31' }),
    movement({ id: 'new', previousId: 'old', amountCents: 1200, validFrom: '2027-02-01' }),
  ];
  const outgoing = (from: string, to: string) =>
    totals(entriesBetween(movements, MY_ACCOUNT, from, to)).outgoing;
  expect(outgoing('2027-01-01', '2027-01-31')).toBe(1000);
  expect(outgoing('2027-02-01', '2027-02-28')).toBe(1200);
});

test('the coming month is shown from the 20th', () => {
  expect(monthToPrepare('2026-12-19')).toBe('2026-12');
  expect(monthToPrepare('2026-12-20')).toBe('2027-01');
});

test('tells when only income is left this month', () => {
  const movements = [
    movement({ kind: 'income', amountCents: 200000, firstDate: '2027-01-27' }),
    movement({ amountCents: 90000, firstDate: '2027-01-05' }),
  ];
  const run = (today: string) =>
    forecastMonth({ movements, account: MY_ACCOUNT, month: JANUARY, today, balance: null });
  expect(run('2027-01-05')).toMatchObject({ outgoingLeft: true, needed: 90000 });
  expect(run('2027-01-06')).toMatchObject({ outgoingLeft: false, needed: 0 });
});
