import { useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useIntro } from '@/auth/intro-provider';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { StepDots } from '@/components/step-dots';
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
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === PAGES.length - 1;

  function showNext() {
    pager.current?.scrollTo({ x: (index + 1) * width });
    setIndex(index + 1);
  }

  return (
    <Screen>
      <View style={styles.top}>
        <StepDots index={index} total={PAGES.length} />
        <Button variant="link" label={t('intro.skip')} onPress={markSeen} />
      </View>
      <ScrollView
        ref={pager}
        testID="intro-pages"
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setIndex(Math.round(nativeEvent.contentOffset.x / width))
        }
        style={styles.pager}>
        {PAGES.map(({ Illustration, title, text }, i) => (
          <View
            key={title}
            // Screen readers use the button: they only read the page on screen.
            accessibilityElementsHidden={i !== index}
            importantForAccessibility={i === index ? 'auto' : 'no-hide-descendants'}
            style={[styles.page, { width }]}>
            <Illustration />
            <AppText variant="headline" style={styles.title}>
              {t(title)}
            </AppText>
            <AppText color="textMuted" style={styles.text}>
              {t(text)}
            </AppText>
          </View>
        ))}
      </ScrollView>
      <View style={styles.action}>
        <Button
          label={t(isLast ? 'intro.start' : 'intro.next')}
          onPress={isLast ? markSeen : showNext}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  // Pages use the full width of the screen, so that they slide from edge to edge.
  pager: { flexGrow: 0, marginHorizontal: -theme.spacing.screen },
  page: { paddingHorizontal: theme.spacing.screen, gap: theme.spacing.gap },
  title: { marginTop: 14 },
  text: { fontSize: 16, lineHeight: 24 },
  action: { marginTop: 'auto' },
});
