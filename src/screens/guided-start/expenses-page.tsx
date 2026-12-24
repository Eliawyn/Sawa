import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CategoryBadge } from '@/components/category-badge';
import { Icon } from '@/components/icon';
import type { Category } from '@/data/model';
import { STARTERS, type StarterKey } from '@/data/starters';
import { theme } from '@/theme';

type Props = {
  categories: readonly Category[];
  ticked: readonly StarterKey[];
  onToggle: (key: StarterKey) => void;
};

export function ExpensesPage({ categories, ticked, onToggle }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.grid}>
      {STARTERS.map(({ key, category: categoryKey }) => {
        const checked = ticked.includes(key);
        const category = categories.find(({ defaultKey }) => defaultKey === categoryKey);
        return (
          <Pressable
            key={key}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            onPress={() => onToggle(key)}
            style={[styles.tile, checked && styles.checked]}>
            <View style={styles.tileTop}>
              <CategoryBadge
                icon={category?.icon ?? 'dots-three'}
                color={category?.color ?? 'beige'}
                size={34}
              />
              <View style={[styles.tick, checked && styles.ticked]}>
                {checked && <Icon name="check" size={14} color={theme.colors.onPrimary} />}
              </View>
            </View>
            <AppText variant="label" style={styles.name}>
              {t(`starters.${key}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    // Two on a line, whatever the width.
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 88,
    padding: 12,
    gap: 8,
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 21,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  checked: { borderColor: theme.colors.primary },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.bar,
  },
  ticked: { backgroundColor: theme.colors.primary },
  name: { fontSize: 14 },
});
