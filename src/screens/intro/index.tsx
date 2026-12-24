import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useIntro } from '@/auth/intro-provider';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { theme } from '@/theme';

import { NeededIllustration, ShareIllustration, YearIllustration } from './illustrations';

const PAGES = [
  { Illustration: NeededIllustration, title: 'intro.neededTitle', text: 'intro.neededText' },
  { Illustration: ShareIllustration, title: 'intro.shareTitle', text: 'intro.shareText' },
  { Illustration: YearIllustration, title: 'intro.yearTitle', text: 'intro.yearText' },
] as const;

export function Intro() {
  const { t } = useTranslation();
  const { markSeen } = useIntro();
  const [index, setIndex] = useState(0);
  const { Illustration, title, text } = PAGES[index];
  const isLast = index === PAGES.length - 1;

  return (
    <Screen>
      <View style={styles.top}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('intro.step', { current: index + 1, total: PAGES.length })}
          style={styles.dots}>
          {PAGES.map((page, i) => (
            <View key={page.title} style={[styles.dot, i === index && styles.currentDot]} />
          ))}
        </View>
        <Button variant="link" label={t('intro.skip')} onPress={markSeen} />
      </View>
      <Illustration />
      <AppText variant="headline" style={styles.title}>
        {t(title)}
      </AppText>
      <AppText color="textMuted" style={styles.text}>
        {t(text)}
      </AppText>
      <View style={styles.action}>
        <Button
          label={t(isLast ? 'intro.start' : 'intro.next')}
          onPress={isLast ? markSeen : () => setIndex(index + 1)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.bar },
  currentDot: { width: 24, backgroundColor: theme.colors.primary },
  title: { marginTop: 14 },
  text: { fontSize: 16, lineHeight: 24 },
  action: { marginTop: 'auto' },
});
