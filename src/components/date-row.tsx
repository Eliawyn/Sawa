import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dayOfMonth, monthOf, type IsoDate } from '@/calculations/dates';
import { formatFullDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { AppText, fonts } from './app-text';
import { MonthDays } from './month-days';
import { MonthHeader } from './month-header';

type Props = {
  label: string;
  value: IsoDate | null;
  /** Shown while there is no date. */
  placeholder: string;
  today: IsoDate;
  onChange: (date: IsoDate) => void;
};

/** A date on one line. Pressing it opens a calendar that looks like the one of the app. */
export function DateRow({ label, value, placeholder, today, onChange }: Props) {
  const { locale } = useLanguage();
  // Null while the calendar is closed.
  const [month, setMonth] = useState<string | null>(null);
  const text = value ? formatFullDate(value, locale) : placeholder;

  function renderDay(date: IsoDate) {
    const selected = date === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={formatFullDate(date, locale)}
        accessibilityState={{ selected }}
        onPress={() => {
          setMonth(null);
          onChange(date);
        }}
        style={({ pressed }) => [
          styles.day,
          date === today && styles.today,
          selected && styles.selected,
          pressed && styles.pressed,
        ]}>
        <AppText
          variant="label"
          color={selected ? 'onPrimary' : 'text'}
          maxFontSizeMultiplier={1.3}>
          {dayOfMonth(date)}
        </AppText>
      </Pressable>
    );
  }

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        accessibilityState={{ expanded: month !== null }}
        onPress={() => setMonth(month === null ? monthOf(value ?? today) : null)}
        style={styles.row}>
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <AppText variant="label" color={value ? 'text' : 'link'} style={styles.value}>
          {text}
        </AppText>
      </Pressable>
      {month !== null && (
        <View style={styles.calendar}>
          <MonthHeader variant="section" month={month} onChange={setMonth} />
          <MonthDays month={month} renderDay={renderDay} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: theme.minTouch },
  label: { flexShrink: 1, fontSize: 14 },
  value: { flex: 1, textAlign: 'right', fontSize: 14, fontFamily: fonts.bold },
  calendar: { gap: 4, paddingBottom: 8 },
  day: {
    minHeight: theme.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.chip,
    borderCurve: 'continuous',
  },
  today: { backgroundColor: theme.colors.background },
  selected: { backgroundColor: theme.colors.primary },
  pressed: { opacity: 0.7 },
});
