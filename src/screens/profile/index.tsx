import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { signOut } from '@/auth/auth-actions';
import { useSession } from '@/auth/session-provider';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import { ErrorView, LoadingView } from '@/components/status-view';
import { errorKey, type ErrorKey } from '@/lib/error-message';

import { LanguageCard } from './language-card';
import { NameCard } from './name-card';
import { useProfile } from './use-profile';

export function Profile() {
  const { state } = useSession();
  // Signing out closes this screen just after the session disappears.
  if (state.status !== 'signedIn') return null;
  const { id, email } = state.session.user;
  return <ProfileContent userId={id} email={email ?? ''} />;
}

function ProfileContent({ userId, email }: { userId: string; email: string }) {
  const { t } = useTranslation();
  const { state, retry, saveName } = useProfile(userId);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  async function handleSignOut() {
    setError(null);
    setSigningOut(true);
    try {
      await signOut();
    } catch (cause) {
      setError(errorKey(cause));
      setSigningOut(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {t('profile.title')}
        </AppText>
        <IconButton icon="x" label={t('common.close')} onPress={() => router.back()} />
      </View>

      {state.status === 'loading' && <LoadingView />}
      {state.status === 'error' && <ErrorView error={state.error} onRetry={retry} />}
      {state.status === 'ready' && (
        <NameCard name={state.profile.displayName} email={email} onSave={saveName} />
      )}
      <LanguageCard />

      <View style={styles.footer}>
        {error && (
          <AppText variant="small" color="danger" accessibilityRole="alert" style={styles.error}>
            {t(error, { count: 0 })}
          </AppText>
        )}
        <Button
          variant="plain"
          label={t('profile.signOut')}
          onPress={handleSignOut}
          loading={signingOut}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  footer: { marginTop: 'auto', gap: 10 },
  error: { textAlign: 'center' },
});
