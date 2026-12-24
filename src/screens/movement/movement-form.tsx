import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useUserId } from '@/auth/session-provider';
import type { IsoDate } from '@/calculations/dates';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChoiceRow } from '@/components/choice-row';
import { DateRow } from '@/components/date-row';
import { ErrorText } from '@/components/error-text';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useLargeText } from '@/components/use-large-text';
import {
  createMovements,
  saveReminder,
  updateMovement,
  type AmountChange,
  type MovementDraft,
} from '@/data/api';
import { useAppData } from '@/data/data-provider';
import type { DefaultCategoryKey, Movement } from '@/data/model';
import { STARTERS, type StarterKey } from '@/data/starters';
import { removeToComplete } from '@/data/to-complete';
import { formatAmountInput } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { parseAmount } from '@/i18n/parse-amount';
import { errorKey, type ErrorKey } from '@/lib/error-message';

import { AmountChangeCard } from './amount-change-card';
import {
  changeDates,
  editSchedule,
  FREQUENCIES,
  frequencyOf,
  shownDate,
  type Frequency,
} from './form-state';
import { MainFields } from './main-fields';
import { ReminderRow } from './reminder-row';
import { StopCard } from './stop-card';
import { SummaryCard } from './summary-card';

type Props = { movement?: Movement; starter?: StarterKey };
type Problem =
  | 'movement.nameRequired'
  | 'movement.amountInvalid'
  | 'movement.dateRequired'
  | 'movement.changeRequired';

export function MovementForm({ movement, starter }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const userId = useUserId();
  const { data, today, refresh } = useAppData();
  const { categories, account, movements, reminders, longReminder } = data;

  const suggestion = STARTERS.find(({ key }) => key === starter);
  const defaultCategory = (key: DefaultCategoryKey) =>
    categories.find((category) => category.defaultKey === key)?.id ?? null;

  const [isIncome, setIsIncome] = useState(movement?.kind === 'income');
  const [name, setName] = useState(movement?.name ?? (starter ? t(`starters.${starter}`) : ''));
  const [amount, setAmount] = useState(
    movement ? formatAmountInput(movement.amountCents, locale) : '',
  );
  const [categoryId, setCategoryId] = useState(
    movement ? movement.categoryId : defaultCategory(suggestion?.category ?? 'other'),
  );
  const [schedule, setSchedule] = useState(
    movement
      ? { every: movement.every, unit: movement.unit }
      : { every: 1, unit: suggestion?.unit ?? ('month' as const) },
  );
  const [date, setDate] = useState<IsoDate | null>(movement ? shownDate(movement, today) : null);
  // Null until the person sets it: the general setting applies.
  const [reminderDays, setReminderDays] = useState<number | null>(null);
  const [change, setChange] = useState<AmountChange | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  // Kept between two tries, so that a lost answer does not add the expense twice.
  const [newId] = useState<string>(() => globalThis.crypto.randomUUID());

  const cents = parseAmount(amount);
  const category = categories.find(({ id }) => id === categoryId);

  const saved = movement && reminders.get(movement.id);
  const isLong = schedule.unit === 'year' || (schedule.unit === 'month' && schedule.every >= 6);
  const applied = saved ?? (isLong && !isIncome ? longReminder : null);
  const shownReminder = reminderDays ?? (applied?.enabled ? applied.daysBefore : 0);

  const newSchedule = movement && date ? editSchedule(movement, { ...schedule, date }, today) : null;
  const possibleChanges =
    movement && newSchedule && cents && cents !== movement.amountCents
      ? changeDates({ ...newSchedule, lastDate: movement.lastDate }, today)
      : [];
  // A date chosen before the schedule was edited may not be a due date any more.
  const validChange =
    change === null || change === 'correction' || possibleChanges.includes(change.from)
      ? change
      : null;

  function pickKind(kind: 'expense' | 'income') {
    setIsIncome(kind === 'income');
    setCategoryId(defaultCategory(kind === 'income' ? 'income' : 'other'));
  }

  function findProblem(): Problem | null {
    if (!name.trim()) return 'movement.nameRequired';
    if (!cents || cents < 0) return 'movement.amountInvalid';
    if (!date) return 'movement.dateRequired';
    if (possibleChanges.length > 0 && !validChange) return 'movement.changeRequired';
    return null;
  }

  async function save() {
    if (saving) return;
    const found = findProblem();
    setProblem(found);
    setError(null);
    if (found || !cents || !date) return;

    const draft: MovementDraft = {
      name: name.trim(),
      kind: isIncome ? 'income' : category?.defaultKey === 'savings' ? 'saving' : 'expense',
      categoryId,
      amountCents: cents,
      ...schedule,
      firstDate: date,
    };
    setSaving(true);
    try {
      let id = newId;
      if (movement && newSchedule) {
        const applies = possibleChanges.length > 0 && validChange ? validChange : 'correction';
        ({ id } = await updateMovement(
          movements,
          movement.id,
          { ...draft, ...newSchedule },
          applies,
        ));
      } else {
        await createMovements(account.id, [{ ...draft, id: newId }]);
      }
      if (reminderDays !== null) {
        await saveReminder(id, {
          enabled: reminderDays > 0,
          daysBefore: reminderDays || longReminder.daysBefore,
        });
      }
      if (starter) await removeToComplete(userId, starter).catch(console.warn);
      await refresh();
      router.back();
    } catch (cause) {
      setError(errorKey(cause));
      setSaving(false);
      // Part of it may be saved: the next try must start from what the database holds.
      void refresh();
    }
  }

  const largeText = useLargeText();
  const frequencies: { value: Frequency; label: string }[] = [
    { value: 'week', label: t('movement.week') },
    { value: 'month', label: t('movement.month') },
    { value: 'quarter', label: t('movement.every3Months') },
    { value: 'half', label: t('movement.every6Months') },
    { value: 'year', label: t('movement.year') },
  ];

  const kindChoice = !movement && !starter && (
    <View style={!largeText && styles.kind}>
      <ChoiceRow
        label={t('movement.kind')}
        value={isIncome ? 'income' : 'expense'}
        onChange={pickKind}
        options={[
          { value: 'expense', label: t('movement.expense') },
          { value: 'income', label: t('movement.income') },
        ]}
      />
    </View>
  );

  return (
    <Screen inSheet>
      <ScreenHeader title={t(movement ? 'movement.editTitle' : 'movement.addTitle')}>
        {!largeText && kindChoice}
      </ScreenHeader>
      {largeText && kindChoice}

      <MainFields
        name={name}
        onNameChange={setName}
        amount={amount}
        onAmountChange={setAmount}
        categories={categories}
        category={category ?? null}
        onCategoryChange={setCategoryId}
        isIncome={isIncome}
      />

      <View style={styles.section}>
        <AppText variant="label" accessibilityRole="header" style={styles.heading}>
          {t('movement.frequency')}
        </AppText>
        <ChoiceRow
          label={t('movement.frequency')}
          value={frequencyOf(schedule)}
          onChange={(value) => setSchedule(FREQUENCIES[value])}
          options={frequencies}
        />
      </View>

      <Card style={styles.details}>
        <DateRow
          label={t('movement.nextDate')}
          value={date}
          placeholder={t('movement.chooseDate')}
          today={today}
          onChange={setDate}
        />
        <ReminderRow days={shownReminder} onChange={setReminderDays} />
      </Card>

      {movement && cents && possibleChanges.length > 0 ? (
        <AmountChangeCard
          before={movement.amountCents}
          after={cents}
          dates={possibleChanges}
          value={validChange}
          onChange={setChange}
        />
      ) : null}

      <SummaryCard cents={cents} schedule={schedule} isIncome={isIncome} />

      <View style={styles.footer}>
        {problem && problem === findProblem() && (
          <AppText variant="small" color="danger" accessibilityRole="alert">
            {t(problem)}
          </AppText>
        )}
        <ErrorText error={error} />
        <Button
          label={t(movement ? 'common.save' : 'movement.add')}
          onPress={save}
          loading={saving}
        />
        {movement && <StopCard movement={movement} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kind: { flexBasis: 190, flexShrink: 1 },
  section: { gap: 8 },
  heading: { fontSize: 14 },
  details: { paddingVertical: 6, paddingHorizontal: 16, gap: 0 },
  footer: { marginTop: 'auto', gap: 10 },
});
