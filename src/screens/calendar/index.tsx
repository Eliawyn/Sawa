import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { firstDay, lastDay, monthOf, shiftMonth, type IsoDate } from '@/calculations/dates';
import { entriesBetween, totals } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { MovementRow } from '@/components/movement-row';
import { Screen } from '@/components/screen';
import { useAppData, useDataState } from '@/data/data-provider';
import { formatAmount, formatLongDate, formatMonthTitle, formatSignedAmount } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { MonthGrid } from './month-grid';

export function Calendar() {
  const { state } = useDataState();
  return state.status === 'ready' ? <CalendarContent /> : null;
}

function CalendarContent() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { data, today } = useAppData();
  const params = useLocalSearchParams<{ month?: string }>();
  const [selected, setSelected] = useState<IsoDate | null>(null);

  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month ?? '') ? params.month! : monthOf(today);
  const { account, movements, categories } = data;
  const entries = entriesBetween(movements, account, firstDay(month), lastDay(month));
  const { income, outgoing } = totals(entries);
  // A day chosen in another month does not count.
  const day = selected && monthOf(selected) === month ? selected : null;
  const shown = day ? entries.filter(({ date }) => date === day) : entries;

  const move = (by: number) => router.setParams({ month: shiftMonth(month, by) });

  return (
    <Screen inTabs>
      <View style={styles.header}>
        <IconButton
          icon="caret-left"
          background="background"
          label={t('calendar.previousMonth')}
          onPress={() => move(-1)}
        />
        <AppText variant="title" accessibilityLiveRegion="polite" style={styles.title}>
          {formatMonthTitle(month, locale)}
        </AppText>
        <IconButton
          icon="caret-right"
          background="background"
          label={t('calendar.nextMonth')}
          onPress={() => move(1)}
        />
      </View>

      <Card accessible background="me" style={styles.account}>
        <AppText variant="label" style={styles.small}>
          {t('accounts.yours')}
        </AppText>
        <AppText variant="amount">
          {outgoing > 0 ? formatSignedAmount(-outgoing, locale) : formatAmount(0, locale)}
        </AppText>
        <AppText variant="label" style={styles.small}>
          {t('calendar.income', {
            amount: income > 0 ? formatSignedAmount(income, locale) : formatAmount(0, locale),
          })}
        </AppText>
      </Card>

      <MonthGrid
        month={month}
        entries={entries}
        categories={categories}
        selected={day}
        onSelect={(date) => setSelected(date === day ? null : date)}
      />

      <Card style={styles.list}>
        <View style={styles.listHeader}>
          <AppText variant="section" accessibilityRole="header" style={styles.listTitle}>
            {day ? formatLongDate(day, locale) : t('calendar.wholeMonth')}
          </AppText>
          {day && (
            <Button
              variant="link"
              label={t('calendar.wholeMonth')}
              onPress={() => setSelected(null)}
            />
          )}
        </View>
        {shown.map((entry) => (
          <MovementRow
            key={`${entry.movement.id}:${entry.date}`}
            entry={entry}
            categories={categories}
          />
        ))}
        {shown.length === 0 && (
          <AppText variant="small" color="textMuted" style={styles.none}>
            {t(day ? 'calendar.emptyDay' : 'calendar.emptyMonth')}
          </AppText>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, textAlign: 'center' },
  account: { gap: 0, paddingVertical: 12, paddingHorizontal: 16, borderRadius: theme.radius.button },
  small: { fontSize: theme.text.caption },
  list: { gap: 0, paddingTop: 8, paddingBottom: 8 },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: theme.minTouch,
  },
  listTitle: { flex: 1 },
  none: { paddingBottom: 10 },
});
