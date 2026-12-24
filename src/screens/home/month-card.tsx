import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { firstDay } from '@/calculations/dates';
import type { MonthForecast } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { formatAmount, formatLongDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { BalanceForm } from './balance-form';

/** Main card of the home screen. The landscape will replace it after version 1. */
export function MonthCard({ forecast }: { forecast: MonthForecast }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [editing, setEditing] = useState(false);
  const { month, from, needed, outgoingLeft, nextIncomeDate, balance } = forecast;

  const wholeMonth = from === firstDay(month);

  function explanation() {
    if (!outgoingLeft) return t('home.noExpenseLeft');
    if (needed === 0) return t('home.incomeFirst');
    if (nextIncomeDate === null) return t('home.untilEndOfMonth');
    return t('home.untilIncome', { date: formatLongDate(nextIncomeDate, locale) });
  }

  return (
    <Card background="me" style={styles.card}>
      <AppText variant="strong">
        {wholeMonth
          ? t('home.neededOn', { date: formatLongDate(from, locale) })
          : t('home.neededToday')}
      </AppText>
      <AppText variant="hero" numberOfLines={1} adjustsFontSizeToFit>
        {formatAmount(needed, locale)}
      </AppText>
      <AppText variant="small" style={styles.explanation}>
        {explanation()}
      </AppText>
      {editing ? (
        <BalanceForm onClose={() => setEditing(false)} />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('home.editBalance')}
          onPress={() => setEditing(true)}
          style={({ pressed }) => [styles.balance, pressed && styles.pressed]}>
          {balance ? (
            <>
              <AppText variant="small" style={styles.balanceText}>
                {t(balance.projected ? 'home.balanceProjected' : 'home.balance', {
                  amount: formatAmount(balance.opening, locale),
                })}
              </AppText>
              <AppText
                variant="label"
                color={balance.shortfall > 0 ? 'danger' : 'income'}
                style={styles.balanceText}>
                {balance.shortfall > 0
                  ? t('home.shortfall', { amount: formatAmount(balance.shortfall, locale) })
                  : t('home.enough', { amount: formatAmount(balance.closing, locale) })}
              </AppText>
            </>
          ) : (
            <AppText variant="label" color="link" style={styles.balanceText}>
              {t('home.addBalance')}
            </AppText>
          )}
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 22, gap: 6, borderRadius: theme.radius.hero },
  explanation: { fontSize: 14, lineHeight: 20 },
  balance: {
    marginTop: 10,
    minHeight: theme.minTouch,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
    rowGap: 2,
    borderRadius: 17,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  pressed: { opacity: 0.7 },
  balanceText: { fontSize: 14 },
});
