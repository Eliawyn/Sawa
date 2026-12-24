import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { IconBadge } from '@/components/icon-badge';
import { SegmentedControl } from '@/components/segmented-control';
import type { LanguageChoice } from '@/i18n';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

// Each language is written in its own language, whatever the one on screen.
const NATIVE_NAMES = { fr: 'Français', en: 'English' } as const;

export function LanguageCard() {
  const { t } = useTranslation();
  const { choice, setChoice } = useLanguage();
  const [open, setOpen] = useState(false);

  const names: Record<LanguageChoice, string> = {
    auto: t('profile.languageAutomatic'),
    ...NATIVE_NAMES,
  };

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.language')}
        accessibilityValue={{ text: names[choice] }}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.row}>
        <IconBadge icon="translate" background={theme.colors.partner} />
        <AppText variant="strong" style={styles.label}>
          {t('profile.language')}
        </AppText>
        <AppText variant="small" color="textMuted">
          {names[choice]}
        </AppText>
        <View style={open && styles.caretOpen}>
          <Icon name="caret-right" size={18} />
        </View>
      </Pressable>
      {open && (
        <SegmentedControl
          label={t('profile.language')}
          value={choice}
          onChange={setChoice}
          options={(['auto', 'fr', 'en'] as const).map((value) => ({ value, label: names[value] }))}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 8, gap: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    minHeight: theme.minTouch,
  },
  label: { flex: 1 },
  caretOpen: { transform: [{ rotate: '90deg' }] },
});
