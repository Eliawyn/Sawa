import { useTranslation } from 'react-i18next';

import { Card } from '@/components/card';
import { TextField } from '@/components/text-field';
import { formatAmount } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

import { formatDateInput } from './form';

export type StartText = { balance: string; salary: string; salaryDay: string };

type Props = {
  text: StartText;
  problems: Record<keyof StartText, boolean> | null;
  onChange: (text: Partial<StartText>) => void;
};

export function StartPage({ text, problems, onChange }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const zero = formatAmount(0, locale);
  return (
    <Card>
      <TextField
        label={t('guidedStart.balance')}
        value={text.balance}
        onChangeText={(balance) => onChange({ balance })}
        placeholder={zero}
        // Unlike the decimal keyboard, this one has a minus sign.
        keyboardType="numbers-and-punctuation"
        returnKeyType="done"
        error={problems?.balance ? t('errors.amountInvalid') : undefined}
      />
      <TextField
        label={t('guidedStart.salary')}
        value={text.salary}
        onChangeText={(salary) => onChange({ salary })}
        placeholder={zero}
        keyboardType="decimal-pad"
        error={problems?.salary ? t('errors.amountInvalid') : undefined}
      />
      <TextField
        label={t('guidedStart.salaryDay')}
        value={text.salaryDay}
        onChangeText={(day) => onChange({ salaryDay: formatDateInput(day, 'month') })}
        placeholder="27"
        keyboardType="number-pad"
        hint={t('guidedStart.salaryDayHint')}
        error={problems?.salaryDay ? t('guidedStart.salaryDayHint') : undefined}
      />
    </Card>
  );
}
