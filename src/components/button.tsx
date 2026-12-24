import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { theme } from '@/theme';

import { AppText } from './app-text';

type Variant = 'primary' | 'outline' | 'plain' | 'link' | 'danger';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: Variant;
  /** Shorter button, for use inside a card. */
  small?: boolean;
  loading?: boolean;
};

export function Button({ label, variant = 'primary', small, loading, disabled, ...props }: Props) {
  const color = {
    primary: 'onPrimary',
    outline: 'text',
    plain: 'text',
    link: 'link',
    danger: 'onPrimary',
  } as const;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      {...props}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        small && styles.small,
        (pressed || disabled) && styles.dimmed,
      ]}>
      {/* The label keeps its place while loading, so the button does not change size. */}
      <AppText
        variant={small || variant === 'link' ? 'label' : 'strong'}
        color={color[variant]}
        style={[styles.label, loading && styles.hidden]}>
        {label}
      </AppText>
      {loading && (
        <View style={styles.spinner}>
          <ActivityIndicator color={theme.colors[color[variant]]} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: theme.radius.button,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: theme.colors.primary },
  outline: { backgroundColor: theme.colors.card, borderWidth: 2, borderColor: theme.colors.bar },
  plain: { backgroundColor: theme.colors.card },
  link: { minHeight: theme.minTouch, paddingHorizontal: 0 },
  danger: { backgroundColor: theme.colors.danger },
  small: { minHeight: theme.minTouch, borderRadius: theme.radius.tile, paddingHorizontal: 14 },
  dimmed: { opacity: 0.7 },
  label: { textAlign: 'center' },
  hidden: { opacity: 0 },
  spinner: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
