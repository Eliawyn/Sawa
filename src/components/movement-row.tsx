import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Entry } from '@/calculations/forecast';
import { useLabels } from '@/data/labels';
import type { Category, Movement } from '@/data/model';
import { formatShortDate, formatSignedAmount } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

import { AppText, fonts } from './app-text';
import { CategoryBadge } from './category-badge';

type Props = { entry: Entry<Movement>; categories: readonly Category[] };

/** One due date in a list. Opens the expense or income. */
export function MovementRow({ entry, categories }: Props) {
  const { locale } = useLanguage();
  const labels = useLabels();
  const { movement, date, cents } = entry;
  const category = categories.find(({ id }) => id === movement.categoryId);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/movement', params: { id: movement.id } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <CategoryBadge icon={category?.icon ?? 'dots-three'} color={category?.color ?? 'beige'} />
      <View style={styles.texts}>
        <AppText variant="strong">{labels.movementName(movement)}</AppText>
        <AppText variant="caption" color="textMuted">
          {formatShortDate(date, locale)} · {labels.frequency(movement)}
        </AppText>
      </View>
      <AppText variant="strong" color={cents > 0 ? 'income' : 'text'} style={styles.amount}>
        {formatSignedAmount(cents, locale)}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  pressed: { opacity: 0.6 },
  texts: { flex: 1 },
  amount: { fontFamily: fonts.bold },
});
