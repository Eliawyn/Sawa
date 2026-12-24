import type { IsoDate } from './dates';
import type { Movement } from './movement';
import { occurrencesBetween } from './occurrences';
import { endOfYearFrom } from './spreading';

export type Member = { userId: string; targetShare: number };
export type Household = { id: string; members: readonly [Member, Member] };

export type MemberBalance = {
  userId: string;
  targetShare: number;
  alreadyPaid: number;
  /** Negative when the person already pays more than their share. */
  leftToContribute: number;
  suggestedMonthlyContribution: number;
};

export type HouseholdBalance = {
  totalShared: number;
  members: [MemberBalance, MemberBalance];
};

/** Percent of a shared expense for a person: its own split, or the target of the household. */
export function shareOf(movement: Pick<Movement, 'split'>, member: Member): number {
  return movement.split ? (movement.split[member.userId] ?? 0) : member.targetShare;
}

/** Splits an amount in two without losing a cent: the second person gets the rest. */
export function splitAmount(cents: number, firstPercent: number): [number, number] {
  const first = Math.round((cents * firstPercent) / 100);
  return [first, cents - first];
}

/** Shared expenses of the next 12 months, and what each person should send to the joint account. */
export function householdBalance(
  movements: readonly Movement[],
  household: Household,
  from: IsoDate,
): HouseholdBalance {
  const [first, second] = household.members;
  const paid = new Map<string | null, number>();
  let totalShared = 0;
  // In cents × percent, so that rounding only happens once, at the end.
  let firstWeighted = 0;

  for (const movement of movements) {
    if (movement.householdId !== household.id) continue;
    if (movement.kind !== 'expense' && movement.kind !== 'saving') continue;
    const count = occurrencesBetween(movement, from, endOfYearFrom(from)).length;
    const total = count * movement.amountCents;
    totalShared += total;
    firstWeighted += total * shareOf(movement, first);
    paid.set(movement.paidBy, (paid.get(movement.paidBy) ?? 0) + total);
  }

  const firstShare = Math.round(firstWeighted / 100);
  const summary = (userId: string, targetShare: number): MemberBalance => {
    const alreadyPaid = paid.get(userId) ?? 0;
    const leftToContribute = targetShare - alreadyPaid;
    return {
      userId,
      targetShare,
      alreadyPaid,
      leftToContribute,
      suggestedMonthlyContribution: Math.max(0, Math.round(leftToContribute / 12)),
    };
  };
  return {
    totalShared,
    members: [
      summary(first.userId, firstShare),
      summary(second.userId, totalShared - firstShare),
    ],
  };
}
