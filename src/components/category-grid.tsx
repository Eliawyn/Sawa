import { Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '@/data/labels';
import type { Category } from '@/data/model';
import { theme } from '@/theme';

import { AppText } from './app-text';
import { CategoryBadge } from './category-badge';

type Props = {
  categories: readonly Category[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** Use on a card, where a white tile would not show. */
  onCard?: boolean;
};

export function CategoryGrid({ categories, selected, onSelect, onCard }: Props) {
  const labels = useLabels();
  return (
    <View style={styles.grid}>
      {categories.map((category) => {
        const isSelected = category.id === selected;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(category.id)}
            style={[styles.tile, onCard && styles.onCard, isSelected && styles.selected]}>
            <CategoryBadge icon={category.icon} color={category.color} />
            <AppText
              variant="label"
              numberOfLines={2}
              maxFontSizeMultiplier={1.4}
              style={styles.name}>
              {labels.categoryName(category)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    // Three on a line, whatever the width.
    flexBasis: '30%',
    flexGrow: 1,
    maxWidth: '32%',
    minHeight: 76,
    paddingHorizontal: 4,
    paddingVertical: 8,
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 21,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  onCard: { backgroundColor: theme.colors.background },
  selected: { borderColor: theme.colors.text },
  name: { fontSize: theme.text.caption, lineHeight: 15, textAlign: 'center' },
});
