import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { IsoMonth } from '@/calculations/dates';
import type { Totals } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { formatAmount, formatMonthName } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

export function LeftToLiveOnCard({ month, totals }: { month: IsoMonth; totals: Totals }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Card accessible style={styles.card}>
      <View style={styles.texts}>
        <AppText variant="strong">
          {t('home.leftToLiveOn', { month: formatMonthName(month, locale) })}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {t('home.leftDetail', {
            income: formatAmount(totals.income, locale),
            outgoing: formatAmount(totals.outgoing, locale),
          })}
        </AppText>
      </View>
      <AppText
        variant="amount"
        color={totals.leftToLiveOn < 0 ? 'danger' : 'text'}>
        {formatAmount(totals.leftToLiveOn, locale)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 23,
  },
  texts: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
});
