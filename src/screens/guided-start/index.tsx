import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useUserId } from '@/auth/session-provider';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ErrorText } from '@/components/error-text';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import { StepDots } from '@/components/step-dots';
import { createMovements, markOnboarded, saveBalance, type MovementDraft } from '@/data/api';
import { useAppData } from '@/data/data-provider';
import type { DefaultCategoryKey } from '@/data/model';
import { STARTERS, type StarterKey } from '@/data/starters';
import { writeToComplete } from '@/data/to-complete';
import { parseAmount } from '@/i18n/parse-amount';
import { errorKey, type ErrorKey } from '@/lib/error-message';

import { AmountsPage, type LineText } from './amounts-page';
import { ExpensesPage } from './expenses-page';
import { readLine } from './form';
import { StartPage, type StartText } from './start-page';

const PAGES = [
  { title: 'guidedStart.expensesTitle', help: 'guidedStart.expensesHelp' },
  { title: 'guidedStart.amountsTitle', help: 'guidedStart.amountsHelp' },
  { title: 'guidedStart.startTitle', help: 'guidedStart.startHelp' },
] as const;

const EMPTY_LINE: LineText = { amount: '', date: '' };

export function GuidedStart() {
  const { t } = useTranslation();
  const userId = useUserId();
  const { data, today, refresh } = useAppData();
  const [page, setPage] = useState(0);
  const [ticked, setTicked] = useState<readonly StarterKey[]>([]);
  const [lines, setLines] = useState<Partial<Record<StarterKey, LineText>>>({});
  const [start, setStart] = useState<StartText>({ balance: '', salary: '', salaryDay: '' });
  const [showProblems, setShowProblems] = useState(false);
  const [running, setRunning] = useState<'finish' | 'skip' | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);
  // Fixed ids: trying again after a lost answer does not create anything twice.
  const [ids] = useState(
    () =>
      new Map(
        [...STARTERS.map(({ key }) => key), 'salary' as const].map((key) => [
          key,
          globalThis.crypto.randomUUID() as string,
        ]),
      ),
  );

  const chosen = STARTERS.filter(({ key }) => ticked.includes(key)).map((starter) => {
    const text = lines[starter.key] ?? EMPTY_LINE;
    return { ...starter, text, line: readLine(text, starter.unit, today) };
  });
  const amountsProblem = chosen.map(({ line }) => line).find((line) => line.status === 'invalid');

  const balance = start.balance.trim() ? parseAmount(start.balance) : undefined;
  const salary = readLine({ amount: start.salary, date: start.salaryDay }, 'month', today);
  const startProblem = {
    balance: balance === null,
    salary: salary.status === 'invalid' && salary.field === 'amount',
    salaryDay: salary.status === 'invalid' && salary.field === 'date',
  };

  const isLast = page === PAGES.length - 1;

  function goTo(next: number) {
    setShowProblems(false);
    setError(null);
    setPage(next);
  }

  function next() {
    const blocked =
      page === 1
        ? amountsProblem !== undefined
        : page === 2 && Object.values(startProblem).some(Boolean);
    if (blocked) setShowProblems(true);
    else if (isLast) void run('finish');
    // Nothing ticked: there is no amount to ask for.
    else goTo(page === 0 && chosen.length === 0 ? 2 : page + 1);
  }

  async function run(action: 'finish' | 'skip') {
    if (running) return;
    setRunning(action);
    setError(null);
    try {
      if (action === 'finish') await saveAnswers();
      await markOnboarded(userId);
      // This screen closes as soon as the profile says that the guided start is done.
      await refresh();
    } catch (cause) {
      setError(errorKey(cause));
    } finally {
      setRunning(null);
    }
  }

  async function saveAnswers() {
    const categoryId = (key: DefaultCategoryKey) =>
      data.categories.find((category) => category.defaultKey === key)?.id ?? null;
    const drafts: (MovementDraft & { id: string })[] = [];
    for (const { key, category, unit, line } of chosen) {
      if (line.status !== 'ready') continue;
      drafts.push({
        id: ids.get(key)!,
        name: t(`starters.${key}`),
        kind: category === 'savings' ? 'saving' : 'expense',
        categoryId: categoryId(category),
        amountCents: line.cents,
        every: 1,
        unit,
        firstDate: line.firstDate,
      });
    }
    if (salary.status === 'ready') {
      drafts.push({
        id: ids.get('salary')!,
        name: t('guidedStart.salaryName'),
        kind: 'income',
        categoryId: categoryId('income'),
        amountCents: salary.cents,
        every: 1,
        unit: 'month',
        firstDate: salary.firstDate,
      });
    }
    await createMovements(data.account.id, drafts);
    if (typeof balance === 'number') await saveBalance(data.account.id, balance);
    await writeToComplete(
      userId,
      chosen.filter(({ line }) => line.status === 'empty').map(({ key }) => key),
    );
  }

  return (
    // The key scrolls back to the top on each page.
    <Screen key={page}>
      <View style={styles.top}>
        {page > 0 && (
          <IconButton
            icon="caret-left"
            label={t('guidedStart.back')}
            onPress={() => goTo(page === 2 && chosen.length === 0 ? 0 : page - 1)}
          />
        )}
        <StepDots index={page} total={PAGES.length} />
        <View style={styles.skip}>
          <Button
            variant="link"
            label={t('intro.skip')}
            onPress={() => run('skip')}
            loading={running === 'skip'}
          />
        </View>
      </View>
      <AppText variant="headline">{t(PAGES[page].title)}</AppText>
      <AppText color="textMuted">{t(PAGES[page].help)}</AppText>

      {page === 0 && (
        <ExpensesPage
          categories={data.categories}
          ticked={ticked}
          onToggle={(key) =>
            setTicked(
              ticked.includes(key) ? ticked.filter((other) => other !== key) : [...ticked, key],
            )
          }
        />
      )}
      {page === 1 && (
        <AmountsPage
          categories={data.categories}
          lines={chosen}
          showProblems={showProblems}
          onChange={(key, text) => setLines({ ...lines, [key]: text })}
        />
      )}
      {page === 2 && (
        <StartPage
          text={start}
          problems={showProblems ? startProblem : null}
          onChange={(text) => setStart({ ...start, ...text })}
        />
      )}

      <View style={styles.action}>
        {showProblems && page === 1 && amountsProblem?.status === 'invalid' && (
          <AppText variant="small" color="danger" accessibilityRole="alert">
            {t(
              amountsProblem.field === 'amount'
                ? 'guidedStart.amountInvalid'
                : 'guidedStart.dateInvalid',
            )}
          </AppText>
        )}
        <ErrorText error={error} />
        <Button
          label={
            isLast
              ? t('guidedStart.finish')
              : page === 0 && chosen.length > 0
                ? t('guidedStart.continueWith', { count: chosen.length })
                : t('guidedStart.continue')
          }
          onPress={next}
          loading={running === 'finish'}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  skip: { marginLeft: 'auto' },
  action: { marginTop: 'auto', gap: 10 },
});
