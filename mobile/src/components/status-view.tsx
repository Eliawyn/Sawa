import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { ErrorKey } from '@/lib/error-message';
import { theme } from '@/theme';

import { AppText } from './app-text';
import { Button } from './button';

export function LoadingView() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <ActivityIndicator accessibilityLabel={t('common.loading')} color={theme.colors.primary} />
    </View>
  );
}

export function ErrorView({ error, onRetry }: { error: ErrorKey; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <AppText style={styles.text}>{t(error, { count: 0 })}</AppText>
      <Button small variant="plain" label={t('common.retry')} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.screen,
    gap: theme.spacing.gap,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  text: { textAlign: 'center' },
});
