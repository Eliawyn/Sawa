import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  addDays,
  dayOfMonth,
  firstDay,
  lastDay,
  weekday,
  type IsoDate,
  type IsoMonth,
} from '@/calculations/dates';
import { weekdayInitials } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { AppText } from './app-text';

type Props = {
  month: IsoMonth;
  renderDay: (date: IsoDate) => ReactNode;
};

/** The days of a month, one week per line, Monday first. */
export function MonthDays({ month, renderDay }: Props) {
  const { locale } = useLanguage();
  const first = firstDay(month);
  const dates = Array.from({ length: dayOfMonth(lastDay(month)) }, (_, i) => addDays(first, i));
  const cells: (IsoDate | null)[] = [...Array<null>(weekday(first)).fill(null), ...dates];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <View style={styles.month}>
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
          {week.map((date, j) => (
            <View key={j} style={styles.cell}>
              {date && renderDay(date)}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  month: { gap: 4 },
  week: { flexDirection: 'row', gap: 4 },
  initial: { flex: 1, textAlign: 'center', fontSize: theme.text.caption },
  // The same width for every cell, whatever the day draws inside.
  cell: { flex: 1 },
});
