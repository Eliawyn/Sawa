import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { signOut } from '@/auth/auth-actions';
import { useSession } from '@/auth/session-provider';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { IconBadge } from '@/components/icon-badge';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { ErrorView, LoadingView } from '@/components/status-view';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { theme } from '@/theme';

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
    <Screen inSheet>
      <ScreenHeader title={t('profile.title')} />

      {state.status === 'loading' && <LoadingView />}
      {state.status === 'error' && <ErrorView error={state.error} onRetry={retry} />}
      {state.status === 'ready' && (
        <NameCard name={state.profile.displayName} email={email} onSave={saveName} />
      )}
      <Card style={styles.links}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('categoryEditor.title')}
          onPress={() => router.push('/categories')}
          style={styles.link}>
          <IconBadge icon="squares-four" background={theme.colors.joint} />
          <AppText variant="strong" style={styles.title}>
            {t('categoryEditor.title')}
          </AppText>
          <Icon name="caret-right" size={18} />
        </Pressable>
      </Card>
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
  links: { paddingVertical: 8 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    minHeight: theme.minTouch,
  },
  title: { flex: 1 },
  footer: { marginTop: 'auto', gap: 10 },
  error: { textAlign: 'center' },
});
