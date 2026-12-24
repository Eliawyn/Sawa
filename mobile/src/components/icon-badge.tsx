import { StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

import { Icon, type IconName } from './icon';

type Props = {
  icon: IconName;
  size?: number;
  background?: string;
  color?: string;
  round?: boolean;
};

/** Icon on a colored tile. */
export function IconBadge({
  icon,
  size = 40,
  background = theme.colors.me,
  color = theme.colors.text,
  round = false,
}: Props) {
  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: round ? size / 2 : size * 0.375,
          backgroundColor: background,
        },
      ]}>
      <Icon name={icon} size={Math.round(size * 0.55)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
