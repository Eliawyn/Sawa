import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '@/theme';

type Props = {
  children: ReactNode;
  inTabs?: boolean;
  /** For routes presented as a modal. */
  inSheet?: boolean;
};

/** Scrolls when the text is large or the keyboard is open; fills the screen otherwise. */
export function Screen({ children, inTabs, inSheet }: Props) {
  const insets = useSafeAreaInsets();
  // On iOS, a sheet already starts below the status bar.
  const iosSheet = inSheet && Platform.OS === 'ios';
  const top = iosSheet ? 8 : insets.top;
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' && !iosSheet ? 'padding' : undefined}>
      <ScrollView
        // KeyboardAvoidingView ignores how far down a sheet starts. This also reveals the field.
        automaticallyAdjustKeyboardInsets={iosSheet}
        keyboardShouldPersistTaps="handled"
        // The number keyboards have no key to close them.
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: top + 12,
            paddingBottom: (inTabs ? 0 : insets.bottom) + 16,
          },
        ]}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: theme.spacing.screen, gap: theme.spacing.gap },
});
