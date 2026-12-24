import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { theme } from '@/theme';

import { AppText, fonts } from './app-text';

export type TextFieldRef = ComponentRef<typeof TextInput>;

type Props = Omit<TextInputProps, 'style' | 'ref'> & {
  label: string;
  hint?: string;
  error?: string;
  ref?: Ref<TextFieldRef>;
};

export function TextField({ label, hint, error, ...props }: Props) {
  return (
    <View style={styles.field}>
      <AppText variant="label" accessible={false}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={theme.colors.textMuted}
        selectionColor={theme.colors.primary}
        {...props}
        style={[styles.input, error ? styles.invalid : null]}
      />
      {error ? (
        <AppText variant="small" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 17,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: theme.colors.background,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontFamily: fonts.semiBold,
    fontSize: 16,
  },
  invalid: { borderColor: theme.colors.danger },
});
