import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';

type Props = {
  title: 'tabs.together' | 'tabs.year';
  text: 'tabs.togetherSoon' | 'tabs.yearSoon';
};

/** Stands in for the tabs built in the next steps. */
export function EmptyTab({ title, text }: Props) {
  const { t } = useTranslation();
  return (
    <Screen inTabs>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {t(title)}
        </AppText>
      </View>
      <Card>
        <AppText color="textMuted">{t(text)}</AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  title: { flex: 1 },
});
