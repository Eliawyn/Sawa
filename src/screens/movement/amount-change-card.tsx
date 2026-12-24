import { useTranslation } from 'react-i18next';

import type { IsoDate } from '@/calculations/dates';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChoiceRow } from '@/components/choice-row';
import type { AmountChange } from '@/data/api';
import { formatAmount, formatFullDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

type Props = {
  before: number;
  after: number;
  /** Due dates the change can start from. Never empty. */
  dates: IsoDate[];
  value: AmountChange | null;
  onChange: (value: AmountChange) => void;
};

/** A correction replaces the amount everywhere. A change keeps the old one in the past months. */
export function AmountChangeCard({ before, after, dates, value, onChange }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const from = value !== null && value !== 'correction' ? value.from : null;
  return (
    <Card background="partner">
      <AppText variant="strong">
        {t('movement.amountChanged', {
          before: formatAmount(before, locale),
          after: formatAmount(after, locale),
        })}
      </AppText>
      <ChoiceRow
        wrap
        label={t('movement.changeChoice')}
        value={value === null ? null : from ? 'change' : 'correction'}
        onChange={(choice) => onChange(choice === 'correction' ? 'correction' : { from: dates[0] })}
        options={[
          { value: 'correction', label: t('movement.correction') },
          { value: 'change', label: t('movement.change') },
        ]}
      />
      {value !== null && (
        <AppText variant="small">
          {t(from ? 'movement.changeHelp' : 'movement.correctionHelp')}
        </AppText>
      )}
      {from && (
        <>
          <AppText variant="label">{t('movement.changeFrom')}</AppText>
          <ChoiceRow
            wrap
            label={t('movement.changeFrom')}
            value={from}
            onChange={(date) => onChange({ from: date })}
            options={dates.map((date) => ({ value: date, label: formatFullDate(date, locale) }))}
          />
        </>
      )}
    </Card>
  );
}
