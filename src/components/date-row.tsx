import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { localDate, type IsoDate } from '@/calculations/dates';
import { formatFullDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

import { AppText, fonts } from './app-text';

type Props = {
  label: string;
  value: IsoDate | null;
  /** Shown while there is no date. */
  placeholder: string;
  today: IsoDate;
  onChange: (date: IsoDate) => void;
};

/** A date on one line. Pressing it opens the calendar of the phone. */
export function DateRow({ label, value, placeholder, today, onChange }: Props) {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const text = value ? formatFullDate(value, locale) : placeholder;

  function toggle() {
    setOpen(!open);
    // The iOS calendar opens with today selected and says nothing when that same day is pressed.
    if (!open && !value && Platform.OS === 'ios') onChange(today);
  }

  function pick(date: Date) {
    setOpen(false);
    onChange(localDate(date));
  }

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={styles.row}>
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <AppText variant="label" color={value ? 'text' : 'link'} style={styles.value}>
          {text}
        </AppText>
      </Pressable>
      {open && (
        <DateTimePicker
          value={noon(value ?? today)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onValueChange={(_, date) => pick(date)}
          onDismiss={() => setOpen(false)}
          accentColor={theme.colors.primary}
          themeVariant="light"
          locale={locale === 'fr' ? 'fr_BE' : 'en_GB'}
        />
      )}
    </View>
  );
}

/** The picker works in the phone's time zone. Noon keeps the same day in all of them. */
function noon(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: theme.minTouch },
  label: { flexShrink: 1, fontSize: 14 },
  value: { flex: 1, textAlign: 'right', fontSize: 14, fontFamily: fonts.bold },
});
