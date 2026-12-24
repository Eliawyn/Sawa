import { StyleSheet, Text, type TextProps } from 'react-native';

import { theme } from '@/theme';

export const fonts = {
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

const { text: sizes, colors } = theme;

const variants = StyleSheet.create({
  hero: { fontFamily: fonts.bold, fontSize: sizes.hero, lineHeight: 62, letterSpacing: -1.7 },
  headline: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.8 },
  amount: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.8 },
  title: { fontFamily: fonts.bold, fontSize: sizes.title, lineHeight: 30, letterSpacing: -0.5 },
  section: { fontFamily: fonts.bold, fontSize: sizes.section, lineHeight: 22 },
  body: { fontFamily: fonts.medium, fontSize: sizes.body, lineHeight: 22 },
  strong: { fontFamily: fonts.semiBold, fontSize: sizes.body, lineHeight: 21 },
  small: { fontFamily: fonts.medium, fontSize: sizes.small, lineHeight: 19 },
  label: { fontFamily: fonts.semiBold, fontSize: sizes.small, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: sizes.caption, lineHeight: 17 },
});

type Props = TextProps & {
  variant?: keyof typeof variants;
  color?: keyof typeof colors;
};

export function AppText({ variant = 'body', color = 'text', style, ...props }: Props) {
  const isTitle = variant === 'title' || variant === 'headline';
  return (
    <Text
      accessibilityRole={isTitle ? 'header' : undefined}
      // Large amounts are already big: they grow less, so that they stay on one line.
      maxFontSizeMultiplier={variant === 'hero' ? 1.2 : undefined}
      {...props}
      style={[variants[variant], { color: colors[color] }, style]}
    />
  );
}
