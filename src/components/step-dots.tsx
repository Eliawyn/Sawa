import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

/** Progress of a few pages. `index` starts at 0. */
export function StepDots({ index, total }: { index: number; total: number }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('intro.step', { current: index + 1, total })}
      style={styles.dots}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.dot, i === index && styles.current]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.bar },
  current: { width: 24, backgroundColor: theme.colors.primary },
});
