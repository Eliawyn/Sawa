import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ErrorText } from '@/components/error-text';
import { TextField } from '@/components/text-field';
import { saveBalance } from '@/data/api';
import { useAppData } from '@/data/data-provider';
import { formatAmount, formatLongDate } from '@/i18n/format';
import { useLanguage } from '@/i18n/language-provider';
import { parseAmount } from '@/i18n/parse-amount';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { theme } from '@/theme';

export function BalanceForm({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { data, refresh } = useAppData();
  const { id, balance } = data.account;
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  async function save() {
    if (saving) return;
    const cents = parseAmount(text);
    setInvalid(cents === null);
    if (cents === null) return;
    setSaving(true);
    setError(null);
    try {
      await saveBalance(id, cents);
      await refresh();
      onClose();
    } catch (cause) {
      setError(errorKey(cause));
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        label={t('home.balanceField')}
        hint={t('home.balanceHint')}
        error={invalid ? t('errors.amountInvalid') : undefined}
        value={text}
        onChangeText={setText}
        placeholder={formatAmount(0, locale)}
        // Unlike the decimal keyboard, this one has a minus sign.
        keyboardType="numbers-and-punctuation"
        returnKeyType="done"
        onSubmitEditing={save}
        autoFocus
      />
      {balance && (
        <AppText variant="small" color="textMuted">
          {t('home.balanceTyped', {
            date: formatLongDate(balance.date, locale),
            amount: formatAmount(balance.cents, locale),
          })}
        </AppText>
      )}
      <ErrorText error={error} />
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button small variant="outline" label={t('common.cancel')} onPress={onClose} />
        </View>
        <View style={styles.action}>
          <Button small label={t('common.save')} onPress={save} loading={saving} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: 10,
    padding: 14,
    gap: 12,
    borderRadius: 17,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
});
