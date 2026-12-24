import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText, fonts } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { CategoryGrid } from '@/components/category-grid';
import { useLabels } from '@/data/labels';
import type { Category } from '@/data/model';
import { theme } from '@/theme';

type Props = {
  name: string;
  onNameChange: (name: string) => void;
  amount: string;
  onAmountChange: (amount: string) => void;
  categories: readonly Category[];
  category: Category | null;
  onCategoryChange: (id: string) => void;
  isIncome: boolean;
};

export function MainFields(props: Props) {
  const { t } = useTranslation();
  const labels = useLabels();
  const [choosing, setChoosing] = useState(false);
  const { category, isIncome } = props;

  // Contributions are created in "Together", and income has a category of its own.
  const offered = props.categories.filter(
    ({ defaultKey }) => defaultKey !== 'contribution' && (isIncome || defaultKey !== 'income'),
  );

  return (
    <Card style={styles.card}>
      <View style={styles.fields}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('movement.chooseCategory', {
            name: labels.categoryName(category ?? { name: null, defaultKey: 'other' }),
          })}
          accessibilityState={{ expanded: choosing }}
          onPress={() => setChoosing(!choosing)}>
          <CategoryBadge
            icon={category?.icon ?? 'dots-three'}
            color={category?.color ?? 'beige'}
            size={48}
          />
        </Pressable>
        <View style={styles.name}>
          <AppText variant="small" color="textMuted" accessible={false}>
            {t('movement.name')}
          </AppText>
          <TextInput
            accessibilityLabel={t('movement.name')}
            value={props.name}
            onChangeText={props.onNameChange}
            selectionColor={theme.colors.primary}
            maxLength={60}
            returnKeyType="done"
            style={[styles.input, styles.nameInput]}
          />
        </View>
        <View style={styles.amount}>
          <AppText variant="small" color="textMuted" accessible={false}>
            {t('movement.amount')}
          </AppText>
          <TextInput
            accessibilityLabel={t('movement.amount')}
            value={props.amount}
            onChangeText={props.onAmountChange}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={theme.colors.textMuted}
            selectionColor={theme.colors.primary}
            style={[styles.input, styles.amountInput]}
          />
        </View>
      </View>
      {choosing && (
        <>
          <CategoryGrid
            onCard
            categories={offered}
            selected={category?.id ?? null}
            onSelect={(id) => {
              props.onCategoryChange(id);
              setChoosing(false);
            }}
          />
          <Button
            variant="link"
            label={t('movement.manageCategories')}
            onPress={() => router.push('/categories')}
          />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, paddingHorizontal: 16 },
  fields: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1.5 },
  amount: { flex: 1 },
  input: {
    minHeight: theme.minTouch,
    padding: 0,
    color: theme.colors.text,
    fontFamily: fonts.bold,
  },
  nameInput: { fontSize: 17 },
  amountInput: { fontSize: 22 },
});
