import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { theme } from '@/theme';

import { Icon, type IconName } from './icon';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  icon: IconName;
  label: string;
  background?: keyof typeof theme.colors;
};

export function IconButton({ icon, label, background = 'card', ...props }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.colors[background], opacity: pressed ? 0.7 : 1 },
      ]}>
      <Icon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: theme.minTouch,
    height: theme.minTouch,
    borderRadius: theme.minTouch / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
