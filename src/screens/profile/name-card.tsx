import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconBadge } from '@/components/icon-badge';
import { TextField } from '@/components/text-field';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { theme } from '@/theme';

type Props = { name: string; email: string; onSave: (name: string) => Promise<void> };

export function NameCard({ name, email, onSave }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  function close() {
    setDraft(null);
    setError(null);
  }

  async function save() {
    if (draft === null || saving) return;
    const next = draft.trim();
    if (!next) {
      setError('errors.firstNameRequired');
      return;
    }
    setSaving(true);
    try {
      await onSave(next);
      close();
    } catch (cause) {
      setError(errorKey(cause));
    } finally {
      setSaving(false);
    }
  }

  if (draft !== null) {
    return (
      <Card>
        <TextField
          label={t('auth.firstName')}
          value={draft}
          onChangeText={setDraft}
          error={error ? t(error, { count: 0 }) : undefined}
          autoFocus
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="done"
          onSubmitEditing={save}
        />
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button small variant="outline" label={t('common.cancel')} onPress={close} />
          </View>
          <View style={styles.action}>
            <Button small label={t('common.save')} onPress={save} loading={saving} />
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card background="me" style={styles.card}>
      <IconBadge icon="user" size={56} round background={theme.colors.card} />
      <View style={styles.texts}>
        <AppText variant="section" style={styles.name}>
          {name || t('profile.noName')}
        </AppText>
        <AppText variant="small">{email}</AppText>
      </View>
      <Button
        small
        variant="plain"
        label={t('profile.edit')}
        accessibilityLabel={t('profile.editLabel')}
        onPress={() => setDraft(name)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 27 },
  texts: { flex: 1 },
  name: { fontSize: 19, lineHeight: 25 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
});
