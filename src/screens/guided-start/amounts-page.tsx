import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import type { Unit } from '@/calculations/movement';
import { AppText, fonts } from '@/components/app-text';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import type { Category, DefaultCategoryKey } from '@/data/model';
import type { StarterKey } from '@/data/starters';
import { formatAmount } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { formatDateInput, type Line } from './form';

export type LineText = { amount: string; date: string };

type Props = {
  categories: readonly Category[];
  lines: readonly {
    key: StarterKey;
    category: DefaultCategoryKey;
    unit: Unit;
    text: LineText;
    line: Line;
  }[];
  showProblems: boolean;
  onChange: (key: StarterKey, text: LineText) => void;
};

export function AmountsPage({ categories, lines, showProblems, onChange }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <>
      <Card style={styles.card}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.row}>
          <View style={styles.texts} />
          <AppText variant="caption" color="textMuted" style={styles.amountHeading}>
            {t('guidedStart.amount')}
          </AppText>
          <AppText variant="caption" color="textMuted" style={styles.dateHeading}>
            {t('guidedStart.date')}
          </AppText>
        </View>
        {lines.map(({ key, category: categoryKey, unit, text, line }) => {
          const name = t(`starters.${key}`);
          const category = categories.find(({ defaultKey }) => defaultKey === categoryKey);
          const yearly = unit === 'year';
          const problem = showProblems && line.status === 'invalid' ? line.field : null;
          return (
            <View key={key} style={styles.row}>
              <CategoryBadge
                icon={category?.icon ?? 'dots-three'}
                color={category?.color ?? 'beige'}
                size={36}
              />
              <View style={styles.texts}>
                <AppText variant="label" style={styles.name}>
                  {name}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {t(yearly ? 'guidedStart.perYear' : 'guidedStart.perMonth')}
                </AppText>
              </View>
              <Field
                accessibilityLabel={t('guidedStart.amountFor', { name })}
                value={text.amount}
                onChangeText={(amount) => onChange(key, { ...text, amount })}
                placeholder={formatAmount(0, locale)}
                keyboardType="decimal-pad"
                width={86}
                invalid={problem === 'amount'}
              />
              <Field
                accessibilityLabel={t(
                  yearly ? 'guidedStart.dayMonthFor' : 'guidedStart.dayFor',
                  { name },
                )}
                value={text.date}
                onChangeText={(date) => onChange(key, { ...text, date: formatDateInput(date, unit) })}
                placeholder={t(
                  yearly ? 'guidedStart.dayMonthPlaceholder' : 'guidedStart.dayPlaceholder',
                )}
                keyboardType="number-pad"
                width={70}
                invalid={problem === 'date'}
              />
            </View>
          );
        })}
      </Card>
      <AppText variant="small" color="textMuted">
        {t('guidedStart.amountsNote')}
      </AppText>
    </>
  );
}

function Field({ width, invalid, ...props }: TextInputProps & { width: number; invalid: boolean }) {
  return (
    <TextInput
      placeholderTextColor={theme.colors.textMuted}
      selectionColor={theme.colors.primary}
      maxFontSizeMultiplier={1.2}
      {...props}
      style={[styles.field, { width }, invalid && styles.invalid]}
    />
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 8, paddingHorizontal: 14, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  texts: { flex: 1 },
  name: { fontSize: 14 },
  amountHeading: { width: 86, textAlign: 'right' },
  dateHeading: { width: 70, textAlign: 'right' },
  field: {
    minHeight: theme.minTouch,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: theme.colors.background,
    borderRadius: theme.radius.chip,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontFamily: fonts.bold,
    fontSize: 15,
    textAlign: 'right',
  },
  invalid: { borderColor: theme.colors.danger },
});
