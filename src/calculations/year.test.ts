import { householdBalance, splitAmount, type Household } from './balance';
import {
  exampleMovements,
  expected,
  HOUSEHOLD,
  movement,
  MY_ACCOUNT,
} from './example.fixture';
import { lastDay } from './dates';
import { entriesBetween, totals } from './forecast';
import { reviewOn, reviewTrend } from './review';
import { alreadySetAside, monthlyCost, setAsidePerMonth, spreadPerMonth } from './spreading';

const START = '2027-01-01';
const ME = HOUSEHOLD.members[0];

describe('spreading', () => {
  test('documented example', () => {
    const byMonth = Array.from({ length: 12 }, (_, i) => {
      const month = `2027-${String(i + 1).padStart(2, '0')}`;
      return totals(entriesBetween(exampleMovements, MY_ACCOUNT, `${month}-01`, lastDay(month)))
        .outgoing;
    });
    expect(byMonth).toEqual(expected.year_my_account.outgoing_by_month);
    expect(spreadPerMonth(exampleMovements, MY_ACCOUNT, START)).toBe(
      expected.year_my_account.spread_amount_per_month,
    );
    expect(setAsidePerMonth(exampleMovements, MY_ACCOUNT, START)).toBe(
      expected.year_my_account.set_aside_per_month,
    );
  });

  test('should already be set aside', () => {
    const insurance = movement({ amountCents: 48000, unit: 'year', firstDate: '2027-01-20' });
    expect(alreadySetAside(insurance, '2027-07-20')).toBe(24000);
    expect(alreadySetAside(insurance, '2027-01-20')).toBe(0);
    // Before the first payment, the cycle is already running.
    expect(alreadySetAside(insurance, '2026-07-20')).toBe(24000);
    expect(alreadySetAside(insurance, '2025-07-20')).toBe(0);
    expect(alreadySetAside(movement(), '2027-01-15')).toBe(0);
    expect(alreadySetAside({ ...insurance, lastDate: '2027-02-01' }, '2027-07-20')).toBe(0);
  });

  test('monthly cost of each frequency', () => {
    const cost = (every: number, unit: 'week' | 'month' | 'year') =>
      monthlyCost({ amountCents: 1200, every, unit });
    expect([cost(1, 'week'), cost(1, 'month'), cost(3, 'month'), cost(1, 'year')]).toEqual([
      5200, 1200, 400, 100,
    ]);
  });
});

describe('balance between partners', () => {
  test('documented example', () => {
    const { totalShared, members } = householdBalance(exampleMovements, HOUSEHOLD, START);
    expect(totalShared).toBe(expected.balance.total_shared);
    [expected.balance.me, expected.balance.sam].forEach((result, i) => {
      expect(members[i]).toMatchObject({
        targetShare: result.target_share,
        alreadyPaid: result.already_paid,
        leftToContribute: result.left_to_contribute,
        suggestedMonthlyContribution: result.suggested_monthly_contribution,
      });
    });
  });

  test('a split of its own wins over the target', () => {
    const shared = { householdId: 'household', accountId: 'joint', paidBy: null };
    const { members } = householdBalance(
      [
        movement({ ...shared, amountCents: 10000, split: { me: 100, sam: 0 } }),
        movement({ ...shared, amountCents: 10000 }),
      ],
      HOUSEHOLD,
      START,
    );
    expect(members.map((member) => member.targetShare)).toEqual([180000, 60000]);
  });

  test('someone who already pays too much contributes nothing', () => {
    const { members } = householdBalance(
      [movement({ householdId: 'household', paidBy: 'sam', accountId: 'sam', amountCents: 9000 })],
      HOUSEHOLD,
      START,
    );
    expect(members[1]).toMatchObject({ leftToContribute: -54000, suggestedMonthlyContribution: 0 });
    expect(members[0].suggestedMonthlyContribution).toBe(4500);
  });

  test('shares always add up to the total', () => {
    for (const percent of [0, 33, 50, 67, 100]) {
      for (const cents of [1, 99, 101, 12345]) {
        const [first, second] = splitAmount(cents, percent);
        expect(first + second).toBe(cents);
      }
    }
    const uneven: Household = {
      ...HOUSEHOLD,
      members: [
        { userId: 'me', targetShare: 33 },
        { userId: 'sam', targetShare: 67 },
      ],
    };
    const { totalShared, members } = householdBalance(
      [movement({ householdId: 'household', unit: 'year', amountCents: 101 })],
      uneven,
      START,
    );
    expect(members[0].targetShare + members[1].targetShare).toBe(totalShared);
  });
});

describe('review by category', () => {
  test('documented example', () => {
    const { byCategory, total } = reviewOn(exampleMovements, ME, START);
    expect(Object.fromEntries(byCategory)).toEqual(expected.review_my_share_per_year);
    expect(total).toBe(expected.review_total);
  });

  test('compares with a year ago', () => {
    const { months, comparison } = reviewTrend(
      [
        movement({ id: 'old', firstDate: '2025-06-01', lastDate: '2026-12-31' }),
        movement({
          id: 'new',
          previousId: 'old',
          firstDate: '2025-06-01',
          validFrom: '2027-01-01',
          amountCents: 1500,
          createdOn: '2026-12-10',
        }),
      ].map((row) => ({ ...row, createdOn: row.createdOn ?? '2025-06-01' })),
      ME,
      '2027-01-15',
    );
    expect(comparison).toEqual({ since: '2026-01', before: 12000, now: 18000, fullYear: true });
    expect(months).toHaveLength(13);
    expect(months[11]).toEqual({ month: '2026-12', cents: 1000 });
    expect(months[12]).toEqual({ month: '2027-01', cents: 1500 });
  });

  test('starts at the first known month, and shows no trend in the very first one', () => {
    // Known since November, although its first payment is far away.
    const tax = movement({
      unit: 'year',
      amountCents: 12000,
      firstDate: '2027-06-15',
      createdOn: '2026-11-20',
    });
    expect(reviewTrend([tax], ME, '2027-01-15').comparison).toEqual({
      since: '2026-11',
      before: 12000,
      now: 12000,
      fullYear: false,
    });
    expect(reviewTrend([tax], ME, '2026-11-25').comparison).toBeNull();
    expect(reviewTrend([], ME, '2026-11-25').comparison).toBeNull();
  });
});
