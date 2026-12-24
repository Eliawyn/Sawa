import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, fonts } from '@/components/app-text';
import { theme } from '@/theme';

const MAX_DAYS = 7;

/** 0 means no reminder. */
export function ReminderRow({ days, onChange }: { days: number; onChange: (days: number) => void }) {
  const { t } = useTranslation();
  return (
    <View>
      <View style={styles.row}>
        <AppText variant="label" style={styles.label}>
          {t('movement.reminder')}
        </AppText>
        <Step
          sign="−"
          label={t('movement.reminderLater')}
          disabled={days === 0}
          onPress={() => onChange(days - 1)}
        />
        <AppText variant="label" accessibilityLiveRegion="polite" style={styles.value}>
          {days === 0 ? t('movement.reminderNone') : t('movement.reminderDays', { count: days })}
        </AppText>
        <Step
          sign="+"
          label={t('movement.reminderEarlier')}
          disabled={days === MAX_DAYS}
          onPress={() => onChange(days + 1)}
        />
      </View>
      {days > 0 && (
        <AppText variant="caption" color="textMuted" style={styles.note}>
          {t('movement.reminderSoon')}
        </AppText>
      )}
    </View>
  );
}

type StepProps = { sign: string; label: string; disabled: boolean; onPress: () => void };

function Step({ sign, label, disabled, onPress }: StepProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.step, disabled && styles.disabled]}>
      <AppText variant="section" maxFontSizeMultiplier={1.4} style={styles.sign}>
        {sign}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { flex: 1, fontSize: 14 },
  value: { minWidth: 104, textAlign: 'center', fontSize: 14, fontFamily: fonts.bold },
  step: {
    width: theme.minTouch,
    height: theme.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.tile,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.background,
  },
  disabled: { opacity: 0.4 },
  sign: { fontSize: 20 },
  note: { paddingVertical: 6 },
});
