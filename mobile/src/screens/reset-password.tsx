import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { exchangeCode, updatePassword } from '@/auth/auth-actions';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingView } from '@/components/status-view';
import { TextField } from '@/components/text-field';
import { MIN_PASSWORD_LENGTH } from '@/config';
import { errorKey, type ErrorKey } from '@/lib/error-message';

/** Opened by the link in the password email. The link must be opened on the phone that asked for it. */
export function ResetPassword({ code }: { code: string | undefined }) {
  const { t } = useTranslation();
  const [ready, setReady] = useState(false);
  const [linkError, setLinkError] = useState<ErrorKey | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!code) {
      setLinkError('errors.linkExpired');
      return;
    }
    exchangeCode(code)
      .then(() => setReady(true))
      .catch((cause) => {
        const key = errorKey(cause);
        setLinkError(key === 'errors.general' ? 'errors.linkExpired' : key);
      });
  }, [code]);

  async function save() {
    if (saving) return;
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError('errors.passwordTooShort');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await updatePassword(password);
      router.replace('/');
    } catch (cause) {
      setError(errorKey(cause));
    } finally {
      setSaving(false);
    }
  }

  if (!ready && !linkError) return <LoadingView />;

  return (
    <Screen>
      <AppText variant="title">{t('auth.newPasswordTitle')}</AppText>
      <Card>
        {linkError ? (
          <>
            <AppText>{t(linkError, { count: MIN_PASSWORD_LENGTH })}</AppText>
            <Button label={t('common.close')} onPress={() => router.replace('/')} />
          </>
        ) : (
          <>
            <TextField
              label={t('auth.newPassword')}
              value={password}
              onChangeText={setPassword}
              error={error ? t(error, { count: MIN_PASSWORD_LENGTH }) : undefined}
              hint={t('auth.passwordHint', { count: MIN_PASSWORD_LENGTH })}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={save}
            />
            <Button label={t('auth.savePassword')} onPress={save} loading={saving} />
          </>
        )}
      </Card>
    </Screen>
  );
}
