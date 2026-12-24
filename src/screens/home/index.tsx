import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { addMonths, monthOf, shiftMonth } from '@/calculations/dates';
import { entriesBetween, forecastMonth, monthToPrepare } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { MovementRow } from '@/components/movement-row';
import { Screen } from '@/components/screen';
import { useAppData, useDataState } from '@/data/data-provider';
import { formatMonthName, formatMonthTitle } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

import { LeftToLiveOnCard } from './left-to-live-on-card';
import { MonthCard } from './month-card';
import { ToCompleteCard } from './to-complete-card';

const UPCOMING_COUNT = 3;

export function Home() {
  const { state } = useDataState();
  // The loading and error views are above the tabs.
  return state.status === 'ready' ? <HomeContent /> : null;
}

function HomeContent() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { data, today, stale } = useAppData();
  const [otherMonth, setOtherMonth] = useState(false);

  const { account, movements, categories } = data;
  const thisMonth = monthOf(today);
  const nextMonth = shiftMonth(thisMonth, 1);
  const showsNext = (monthToPrepare(today) === nextMonth) !== otherMonth;
  const month = showsNext ? nextMonth : thisMonth;

  const forecast = forecastMonth({ movements, account, month, today, balance: account.balance });
  const upcoming = entriesBetween(movements, account, today, addMonths(today, 12))
    .filter(({ cents }) => cents < 0)
    .slice(0, UPCOMING_COUNT);

  return (
    <Screen inTabs>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {formatMonthTitle(month, locale)}
        </AppText>
        <IconButton
          icon={showsNext ? 'caret-left' : 'caret-right'}
          label={t('home.seeMonth', {
            month: formatMonthName(showsNext ? thisMonth : nextMonth, locale),
          })}
          onPress={() => setOtherMonth(!otherMonth)}
        />
        <IconButton
          icon="user"
          label={t('profile.title')}
          background="me"
          onPress={() => router.push('/profile')}
        />
      </View>

      {stale && (
        <AppText variant="small" color="textMuted" accessibilityRole="alert">
          {t('home.offline', { error: t(stale, { count: 0 }) })}
        </AppText>
      )}

      {movements.length === 0 ? (
        <Card background="me" style={styles.empty}>
          <AppText variant="title">{t('home.emptyTitle')}</AppText>
          <AppText>{t('home.emptyText')}</AppText>
          <Button label={t('home.addFirst')} onPress={() => router.push('/movement')} />
        </Card>
      ) : (
        <>
          <MonthCard forecast={forecast} />
          <LeftToLiveOnCard month={month} totals={forecast.totals} />
        </>
      )}

      <ToCompleteCard />

      {movements.length > 0 && (
        <Card style={styles.upcoming}>
          <View style={styles.cardHeader}>
            <AppText variant="section" accessibilityRole="header" style={styles.title}>
              {t('home.upcoming')}
            </AppText>
            <Button
              variant="link"
              label={t('home.seeAll')}
              onPress={() => router.navigate({ pathname: '/calendar', params: { month } })}
            />
          </View>
          {upcoming.map((entry) => (
            <MovementRow
              key={`${entry.movement.id}:${entry.date}`}
              entry={entry}
              categories={categories}
            />
          ))}
          {upcoming.length === 0 && (
            <AppText variant="small" color="textMuted" style={styles.none}>
              {t('home.noUpcoming')}
            </AppText>
          )}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1 },
  empty: { padding: 22 },
  upcoming: { paddingTop: 8, paddingBottom: 8, gap: 0 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  none: { paddingBottom: 10 },
});
