import type { ExpoConfig } from 'expo/config';

import { APP_NAME, APP_SLUG } from './src/config.ts';
import { theme } from './src/theme.ts';

const config: ExpoConfig = {
  name: APP_NAME,
  slug: APP_SLUG,
  scheme: APP_SLUG,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  // The theme only has light colors.
  userInterfaceStyle: 'light',
  backgroundColor: theme.colors.background,
  platforms: ['ios', 'android'],
  android: {
    adaptiveIcon: {
      backgroundColor: theme.colors.me,
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    ['expo-splash-screen', { backgroundColor: theme.colors.background }],
    'expo-localization',
    'expo-web-browser',
    'expo-font',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
