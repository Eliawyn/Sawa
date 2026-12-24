import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { IntroProvider, useIntro } from '@/auth/intro-provider';
import { SessionProvider, useSession } from '@/auth/session-provider';
import { ErrorView, LoadingView } from '@/components/status-view';
import { DataProvider, useDataState } from '@/data/data-provider';
import { LanguageProvider } from '@/i18n/language-provider';
import { theme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  // Without the fonts, the app still works with the system one.
  if (!fontsLoaded && !fontsError) return null;

  return (
    <LanguageProvider>
      <IntroProvider>
        <SessionProvider>
          <StatusBar style="dark" />
          <Navigation />
        </SessionProvider>
      </IntroProvider>
    </LanguageProvider>
  );
}

function Navigation() {
  const { state, retry } = useSession();
  const { seen } = useIntro();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  if (state.status === 'loading') return <LoadingView />;
  if (state.status === 'error') return <ErrorView error={state.error} onRetry={retry} />;

  const userId = state.status === 'signedIn' ? state.session.user.id : null;
  return (
    // The key drops the data of the previous person when someone else signs in.
    <DataProvider key={userId} userId={userId}>
      <Screens signedIn={userId !== null} introSeen={seen} />
    </DataProvider>
  );
}

function Screens({ signedIn, introSeen }: { signedIn: boolean; introSeen: boolean }) {
  const { state, retry } = useDataState();
  const loaded = state.status === 'ready';
  const guided = loaded && !state.data.onboarded;
  // Explicit, because the router would otherwise pick any screen when the open one goes away.
  const home = !signedIn ? (introSeen ? 'sign-in' : 'intro') : guided ? 'guided-start' : '(tabs)';
  return (
    <View style={styles.screens}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}>
        <Stack.Protected guard={signedIn && !guided} redirectTo={home}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && loaded && !guided} redirectTo={home}>
          <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
          <Stack.Screen name="movement" options={{ presentation: 'modal' }} />
          <Stack.Screen name="categories" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && guided} redirectTo={home}>
          <Stack.Screen name="guided-start" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn && !introSeen} redirectTo={home}>
          <Stack.Screen name="intro" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn && introSeen} redirectTo={home}>
          <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="auth/reset" />
      </Stack>
      {/* Above the screens rather than instead of them: a password reset in progress stays open. */}
      {signedIn && !loaded && (
        <View style={StyleSheet.absoluteFill}>
          {state.status === 'error' ? (
            <ErrorView error={state.error} onRetry={retry} />
          ) : (
            <LoadingView />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ screens: { flex: 1 } });
