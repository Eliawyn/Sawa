import { useTranslation } from 'react-i18next';

import type { Unit } from '@/calculations/movement';
import { monthlyCost } from '@/calculations/spreading';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { formatAmount, formatSignedAmount } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

type Props = { cents: number | null; schedule: { every: number; unit: Unit }; isIncome: boolean };

export function SummaryCard({ cents, schedule, isIncome }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const known = cents !== null && cents > 0 ? cents : null;
  const isMonthly = schedule.unit === 'month' && schedule.every === 1;
  return (
    <Card background="me" accessibilityLiveRegion="polite" style={{ gap: 4 }}>
      <AppText variant="section">
        {isIncome
          ? t('movement.toYourAccount', { amount: formatSignedAmount(known ?? 0, locale) })
          : t('movement.personal')}
      </AppText>
      <AppText variant="small">{t('movement.onlyYou')}</AppText>
      {known && (
        <AppText variant="small">
          {t(isMonthly ? 'movement.smoothMonthly' : 'movement.smooth', {
            amount: formatAmount(monthlyCost({ ...schedule, amountCents: known }), locale),
          })}
        </AppText>
      )}
    </Card>
  );
}
