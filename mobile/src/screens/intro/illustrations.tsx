import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { IconName } from '@/components/icon';
import { IconBadge } from '@/components/icon-badge';
import { formatAmount, formatLongDate, formatPercent } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { theme } from '@/theme';

type Color = keyof typeof theme.colors;

// The amounts are examples: they explain the app and never come from real data.
export function NeededIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Panel background="me">
      <AppText variant="strong" style={styles.caption}>
        {t('intro.neededOn', { date: formatLongDate('2027-01-01', locale) })}
      </AppText>
      <AppText variant="hero" numberOfLines={1} adjustsFontSizeToFit>
        {formatAmount(136800, locale)}
      </AppText>
      <Row
        icon="house"
        color="joint"
        label={t('intro.rent')}
        value={t('common.onDay', { count: 5, ordinal: true })}
      />
      <Row
        icon="car"
        color="partner"
        label={t('intro.insurance')}
        value={t('common.onDay', { count: 20, ordinal: true })}
      />
    </Panel>
  );
}

export function ShareIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const half = formatPercent(50, locale);
  return (
    <Panel background="partner">
      <Row icon="user" color="me" label={t('intro.you')} value={half} />
      <Row icon="user" color="partner" label={t('intro.partner')} value={half} />
      <Row
        icon="piggy-bank"
        color="joint"
        label={t('intro.jointAccount')}
        value={t('intro.jointAccountEnough')}
      />
    </Panel>
  );
}

export function YearIllustration() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Panel background="joint">
      <Row
        icon="car"
        color="partner"
        label={t('intro.carInsurance')}
        value={formatAmount(48000, locale)}
      />
      <Row
        icon="house"
        color="me"
        label={t('intro.homeInsurance')}
        value={formatAmount(36000, locale)}
      />
      <AppText variant="strong" style={[styles.caption, styles.setAside]}>
        {t('intro.setAside')}
      </AppText>
      <AppText variant="hero" numberOfLines={1} adjustsFontSizeToFit style={styles.monthly}>
        {t('intro.perMonth', { amount: formatAmount(7000, locale) })}
      </AppText>
    </Panel>
  );
}

function Panel({ background, children }: { background: Color; children: ReactNode }) {
  return (
    <View style={[styles.panel, { backgroundColor: theme.colors[background] }]}>{children}</View>
  );
}

function Row(props: { icon: IconName; color: Color; label: string; value: string }) {
  return (
    <View accessible style={styles.row}>
      <IconBadge icon={props.icon} size={44} background={theme.colors[props.color]} />
      <AppText variant="strong" style={styles.rowLabel}>
        {props.label}
      </AppText>
      <AppText variant="section">{props.value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    minHeight: 400,
    padding: 24,
    gap: 12,
    justifyContent: 'center',
    borderRadius: 34,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 21,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  rowLabel: { flex: 1 },
  caption: { fontSize: 16 },
  setAside: { marginTop: 8 },
  monthly: { fontSize: 44, lineHeight: 50 },
});
