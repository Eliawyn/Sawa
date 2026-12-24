import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useUserId } from '@/auth/session-provider';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { IconButton } from '@/components/icon-button';
import { useAppData } from '@/data/data-provider';
import { STARTERS, type StarterKey } from '@/data/starters';
import { removeToComplete } from '@/data/to-complete';
import { theme } from '@/theme';

/** Expenses ticked in the guided start without an amount. */
export function ToCompleteCard() {
  const { t } = useTranslation();
  const userId = useUserId();
  const { data, refresh } = useAppData();
  const keys = data.toComplete;

  async function dismiss(key: StarterKey) {
    await removeToComplete(userId, key).catch(console.warn);
    await refresh();
  }

  if (keys.length === 0) return null;
  return (
    <Card background="partner" style={styles.card}>
      <View>
        <AppText variant="section" accessibilityRole="header">
          {t('home.toComplete')}
        </AppText>
        <AppText variant="small">{t('home.toCompleteText')}</AppText>
      </View>
      {keys.map((key) => {
        const starter = STARTERS.find((other) => other.key === key);
        const category = data.categories.find((one) => one.defaultKey === starter?.category);
        const name = t(`starters.${key}`);
        return (
          <View key={key} style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/movement', params: { starter: key } })}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
              <CategoryBadge
                icon={category?.icon ?? 'dots-three'}
                color={category?.color ?? 'beige'}
              />
              <AppText variant="strong" style={styles.name}>
                {name}
              </AppText>
            </Pressable>
            <IconButton
              icon="x"
              label={t('home.toCompleteDismiss', { name })}
              onPress={() => dismiss(key)}
            />
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingBottom: 10, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 },
  pressed: { opacity: 0.6 },
  name: { flex: 1 },
});
