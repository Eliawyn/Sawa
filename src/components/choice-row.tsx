import { Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

import { AppText } from './app-text';
import { useLargeText } from './use-large-text';

type Props<Value extends string> = {
  label: string;
  options: readonly { value: Value; label: string }[];
  /** Null while nothing is chosen. */
  value: Value | null;
  onChange: (value: Value) => void;
  /** Lets the choices go to a second line when they are too long for one. */
  wrap?: boolean;
  /** Use on a card, where a white choice would not show. */
  onCard?: boolean;
};

/** One choice among a few, each on its own button. */
export function ChoiceRow<Value extends string>(props: Props<Value>) {
  const { label, options, value, onChange, onCard } = props;
  const largeText = useLargeText();
  const wrap = props.wrap || largeText;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.row, wrap && styles.wrap]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              wrap && styles.wrapped,
              onCard && styles.onCard,
              selected && styles.selected,
            ]}>
            <AppText
              variant="label"
              color={selected ? 'onPrimary' : 'text'}
              style={styles.label}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  wrap: { flexWrap: 'wrap' },
  option: {
    flex: 1,
    minHeight: theme.minTouch,
    paddingHorizontal: 4,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.tile,
    borderCurve: 'continuous',
    backgroundColor: theme.colors.card,
  },
  wrapped: { flex: 0, flexGrow: 1, flexBasis: 'auto', paddingHorizontal: 14 },
  onCard: { backgroundColor: theme.colors.background },
  selected: { backgroundColor: theme.colors.primary },
  label: { textAlign: 'center' },
});
