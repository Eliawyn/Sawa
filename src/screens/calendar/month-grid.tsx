import { Pressable, StyleSheet, View } from 'react-native';

import { dayOfMonth, type IsoDate, type IsoMonth } from '@/calculations/dates';
import type { Entry } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { getCategoryColors } from '@/components/category-badge';
import { Icon, isIconName } from '@/components/icon';
import { MonthDays } from '@/components/month-days';
import { useLabels } from '@/data/labels';
import type { Category, Movement } from '@/data/model';
import { formatLongDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

type Props = {
  month: IsoMonth;
  entries: readonly Entry<Movement>[];
  categories: readonly Category[];
  selected: IsoDate | null;
  onSelect: (date: IsoDate) => void;
};

export function MonthGrid({ month, entries, categories, selected, onSelect }: Props) {
  const { locale } = useLanguage();
  const labels = useLabels();

  function renderDay(date: IsoDate) {
    const due = entries.filter((entry) => entry.date === date);
    const category = categories.find(({ id }) => id === due[0]?.movement.categoryId);
    const colors = due.length > 0 ? getCategoryColors(category?.color ?? 'beige') : null;
    const icon = category && isIconName(category.icon) ? category.icon : 'dots-three';
    const isSelected = date === selected;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[
          formatLongDate(date, locale),
          ...due.map(({ movement }) => labels.movementName(movement)),
        ].join(', ')}
        accessibilityState={{ selected: isSelected }}
        onPress={() => onSelect(date)}
        style={[
          styles.day,
          colors && { backgroundColor: colors.bg },
          isSelected && styles.selected,
        ]}>
        <AppText variant="label" maxFontSizeMultiplier={1.3} style={styles.number}>
          {dayOfMonth(date)}
        </AppText>
        {colors ? <Icon name={icon} size={20} color={colors.fg} /> : <View style={styles.noIcon} />}
      </Pressable>
    );
  }

  return (
    <Card style={styles.card}>
      <MonthDays month={month} renderDay={renderDay} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, paddingHorizontal: 10 },
  day: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: theme.radius.chip,
    borderCurve: 'continuous',
  },
  selected: { borderColor: theme.colors.text },
  number: { fontSize: theme.text.caption, lineHeight: 15 },
  noIcon: { height: 20 },
});
