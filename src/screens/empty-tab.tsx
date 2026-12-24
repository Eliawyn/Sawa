import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';

type Props = {
  title: 'tabs.home' | 'tabs.calendar' | 'tabs.add' | 'tabs.together' | 'tabs.year';
  action?: ReactNode;
};

/** Stands in for the tabs built in the next steps. */
export function EmptyTab({ title, action }: Props) {
  const { t } = useTranslation();
  return (
    <Screen inTabs>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {t(title)}
        </AppText>
        {action}
      </View>
      <Card>
        <AppText color="textMuted">{t('tabs.empty')}</AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  title: { flex: 1 },
});
