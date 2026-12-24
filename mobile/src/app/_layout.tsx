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

import { IntroProvider, useIntro } from '@/auth/intro-provider';
import { SessionProvider, useSession } from '@/auth/session-provider';
import { ErrorView, LoadingView } from '@/components/status-view';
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

  const signedIn = state.status === 'signedIn';
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn && !seen}>
        <Stack.Screen name="intro" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn && seen}>
        <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="auth/callback" />
      <Stack.Screen name="auth/reset" />
    </Stack>
  );
}
