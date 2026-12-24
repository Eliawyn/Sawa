import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { IconButton } from './icon-button';

/** Title of a screen that opens on top of the others, with its close button. */
export function ScreenHeader({ title, children }: { title: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <AppText variant="title" style={styles.title}>
        {title}
      </AppText>
      {children}
      <IconButton icon="x" label={t('common.close')} onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
});
