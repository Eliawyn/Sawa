import { Pressable, StyleSheet, View } from 'react-native';

import {
  addDays,
  dayOfMonth,
  firstDay,
  lastDay,
  weekday,
  type IsoDate,
  type IsoMonth,
} from '@/calculations/dates';
import type { Entry } from '@/calculations/forecast';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { getCategoryColors } from '@/components/category-badge';
import { Icon, isIconName } from '@/components/icon';
import { useLabels } from '@/data/labels';
import type { Category, Movement } from '@/data/model';
import { formatLongDate, weekdayInitials } from '@/i18n/format';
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
  const first = firstDay(month);
  const dates = Array.from({ length: dayOfMonth(lastDay(month)) }, (_, i) => addDays(first, i));
  const cells: (IsoDate | null)[] = [...Array<null>(weekday(first)).fill(null), ...dates];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  function renderDay(date: IsoDate) {
    const due = entries.filter((entry) => entry.date === date);
    const category = categories.find(({ id }) => id === due[0]?.movement.categoryId);
    const colors = due.length > 0 ? getCategoryColors(category?.color ?? 'beige') : null;
    const icon = category && isIconName(category.icon) ? category.icon : 'dots-three';
    const isSelected = date === selected;
    return (
      <Pressable
        key={date}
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
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.week}>
        {weekdayInitials(locale).map((initial, i) => (
          <AppText
            key={i}
            variant="label"
            color="textMuted"
            maxFontSizeMultiplier={1.3}
            style={styles.initial}>
            {initial}
          </AppText>
        ))}
      </View>
      {weeks.map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((date, j) => (date ? renderDay(date) : <View key={j} style={styles.day} />))}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, paddingHorizontal: 10, gap: 4 },
  week: { flexDirection: 'row', gap: 4 },
  initial: { flex: 1, textAlign: 'center', fontSize: theme.text.caption },
  day: {
    flex: 1,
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
