import examples from '../../docs/calculation-examples.json';

import type { Household } from './balance';
import type { Account, Kind, Unit } from './movement';
import type { ReviewedMovement } from './review';

export const HOUSEHOLD: Household = {
  id: 'household',
  members: [
    { userId: 'me', targetShare: 50 },
    { userId: 'sam', targetShare: 50 },
  ],
};
export const MY_ACCOUNT: Account = { id: 'me', householdId: null };
export const JOINT_ACCOUNT: Account = { id: 'joint', householdId: 'household' };

export function movement(changes: Partial<ReviewedMovement> = {}): ReviewedMovement {
  return {
    id: 'movement',
    accountId: 'me',
    paidBy: 'me',
    householdId: null,
    previousId: null,
    categoryId: null,
    kind: 'expense',
    amountCents: 1000,
    every: 1,
    unit: 'month',
    firstDate: '2027-01-01',
    validFrom: null,
    lastDate: null,
    split: null,
    createdOn: null,
    ...changes,
  };
}

/** The documented example, as the app would load it. */
export const exampleMovements = examples.movements.map((row) =>
  movement({
    id: row.name,
    accountId: row.account,
    paidBy: row.account === 'joint' ? null : row.account,
    householdId:
      row.account === 'joint' || row.for_whom === 'both' || row.kind === 'contribution'
        ? 'household'
        : null,
    categoryId: row.category,
    kind: row.kind as Kind,
    amountCents: row.amount_cents,
    every: row.every,
    unit: row.unit as Unit,
    firstDate: row.first_date,
  }),
);

export const { expected } = examples;
