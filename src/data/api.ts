import type { IsoDate } from '@/calculations/dates';
import type { Unit } from '@/calculations/movement';
import type { TablesInsert } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

import {
  toBalance,
  toCategory,
  toMovement,
  type AppData,
  type Movement,
  type Reminder,
} from './model';
import { readToComplete } from './to-complete';
import { planStop, versionsOf } from './versions';

export async function fetchAppData(userId: string): Promise<AppData> {
  const [profile, account, categories, reminders, toComplete] = await Promise.all([
    supabase
      .from('profiles')
      .select('onboarded_at, long_reminders, long_reminder_days')
      .eq('id', userId)
      .single(),
    supabase.from('accounts').select('*').eq('owner_id', userId).single(),
    supabase.from('categories').select('*').eq('owner_id', userId).order('created_at'),
    supabase.from('movement_reminders').select('*').eq('user_id', userId),
    readToComplete(userId),
  ]);
  for (const { error } of [profile, account, categories, reminders]) if (error) throw error;

  const movements = await fetchMovements(account.data!.id);
  return {
    account: { id: account.data!.id, householdId: null, balance: toBalance(account.data!) },
    categories: categories.data!.map(toCategory),
    movements,
    reminders: new Map(
      reminders.data!.map((row) => [
        row.movement_id,
        { enabled: row.enabled, daysBefore: row.days_before },
      ]),
    ),
    longReminder: {
      enabled: profile.data!.long_reminders,
      daysBefore: profile.data!.long_reminder_days,
    },
    onboarded: profile.data!.onboarded_at !== null,
    toComplete,
  };
}

const PAGE_SIZE = 1000;

/** The server returns at most 1,000 rows at a time, and a missing one would make the total wrong. */
async function fetchMovements(accountId: string): Promise<Movement[]> {
  const movements: Movement[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('movements')
      .select('*')
      .eq('account_id', accountId)
      .order('id')
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    movements.push(...data.map(toMovement));
    if (data.length < PAGE_SIZE) return movements;
  }
}

export async function saveBalance(accountId: string, cents: number): Promise<void> {
  // Reading the row back makes a silent refusal an error.
  const { error } = await supabase
    .from('accounts')
    .update({ balance_cents: cents, balance_updated_at: new Date().toISOString() })
    .eq('id', accountId)
    .select('id')
    .single();
  if (error) throw error;
}

export type MovementDraft = {
  name: string;
  kind: 'expense' | 'saving' | 'income';
  categoryId: string | null;
  amountCents: number;
  every: number;
  unit: Unit;
  firstDate: IsoDate;
};

/**
 * The id comes from the app: sending the same rows again after a lost answer replaces them,
 * instead of creating them twice.
 */
export async function createMovements(
  accountId: string,
  drafts: readonly (MovementDraft & { id: string })[],
): Promise<void> {
  if (drafts.length === 0) return;
  const rows = drafts.map(
    (draft): TablesInsert<'movements'> => ({ id: draft.id, account_id: accountId, ...toRow(draft) }),
  );
  const { error } = await supabase.from('movements').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

export type AmountChange = 'correction' | { from: IsoDate };

export async function updateMovement(
  movements: readonly Movement[],
  id: string,
  draft: MovementDraft & { validFrom: IsoDate | null },
  change: AmountChange,
): Promise<{ id: string }> {
  // A new name or category also applies to the older amounts of the same expense.
  const others = versionsOf(movements, id).filter((version) => version.id !== id);
  if (others.length > 0) {
    const { error } = await supabase
      .from('movements')
      .update({ name: draft.name, category_id: draft.categoryId, kind: draft.kind })
      .in('id', others.map((version) => version.id));
    if (error) throw error;
  }

  const { amount_cents, ...row } = toRow(draft);
  const { error } = await supabase
    .from('movements')
    .update({
      ...row,
      valid_from: draft.validFrom,
      ...(change === 'correction' ? { amount_cents } : {}),
    })
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
  if (change === 'correction') return { id };

  const { data, error: changeError } = await supabase.rpc('change_amount', {
    movement: id,
    new_amount_cents: amount_cents,
    from_date: change.from,
  });
  if (changeError) throw changeError;
  return { id: data };
}

function toRow(draft: MovementDraft) {
  return {
    name: draft.name,
    kind: draft.kind,
    category_id: draft.categoryId,
    amount_cents: draft.amountCents,
    every: draft.every,
    unit: draft.unit,
    first_date: draft.firstDate,
  };
}

/** Nothing more is due after today. What was already paid stays in the past months. */
export async function stopMovement(
  movements: readonly Movement[],
  id: string,
  today: IsoDate,
): Promise<void> {
  const { end, remove } = planStop(versionsOf(movements, id), today);
  if (end.length > 0) {
    const { error } = await supabase.from('movements').update({ last_date: today }).in('id', end);
    if (error) throw error;
  }
  await removeRows(remove);
}

/** For a mistake: the expense also disappears from the past months. */
export async function deleteMovement(movements: readonly Movement[], id: string): Promise<void> {
  await removeRows(versionsOf(movements, id).map((version) => version.id));
}

async function removeRows(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from('movements').delete().in('id', ids);
  if (error) throw error;
}

export async function saveReminder(movementId: string, reminder: Reminder): Promise<void> {
  const { error } = await supabase.from('movement_reminders').upsert(
    { movement_id: movementId, enabled: reminder.enabled, days_before: reminder.daysBefore },
    { onConflict: 'movement_id,user_id' },
  );
  if (error) throw error;
}

export type CategoryDraft = { name: string | null; icon: string; color: string };

export async function saveCategory(id: string | null, draft: CategoryDraft): Promise<string> {
  const query = id
    ? supabase.from('categories').update(draft).eq('id', id)
    : supabase.from('categories').insert(draft);
  const { data, error } = await query.select('id').single();
  if (error) throw error;
  return data.id;
}

export async function markOnboarded(userId: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ onboarded_at: new Date().toISOString() })
    .eq('id', userId)
    .select('id')
    .single();
  if (error) throw error;
}
