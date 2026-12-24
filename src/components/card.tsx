import { StyleSheet, View, type ViewProps } from 'react-native';

import { theme } from '@/theme';

type Props = ViewProps & { background?: keyof typeof theme.colors };

export function Card({ background = 'card', style, ...props }: Props) {
  return (
    <View {...props} style={[styles.card, { backgroundColor: theme.colors[background] }, style]} />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    padding: theme.spacing.card,
    gap: 12,
  },
});
