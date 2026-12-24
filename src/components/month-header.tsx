import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { shiftMonth, type IsoMonth } from '@/calculations/dates';
import { formatMonthTitle } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';

import { AppText } from './app-text';
import { IconButton } from './icon-button';

type Props = {
  month: IsoMonth;
  onChange: (month: IsoMonth) => void;
  /** Title of a screen, or of a part of it. */
  variant?: 'title' | 'section';
};

/** Name of a month between two arrows. */
export function MonthHeader({ month, onChange, variant = 'title' }: Props) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <View style={styles.header}>
      <IconButton
        icon="caret-left"
        background="background"
        label={t('calendar.previousMonth')}
        onPress={() => onChange(shiftMonth(month, -1))}
      />
      <AppText variant={variant} accessibilityLiveRegion="polite" style={styles.title}>
        {formatMonthTitle(month, locale)}
      </AppText>
      <IconButton
        icon="caret-right"
        background="background"
        label={t('calendar.nextMonth')}
        onPress={() => onChange(shiftMonth(month, 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, textAlign: 'center' },
});
