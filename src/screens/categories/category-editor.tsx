import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { getCategoryColors, type CategoryColor } from '@/components/category-badge';
import { ErrorText } from '@/components/error-text';
import { Icon, type IconName } from '@/components/icon';
import { TextField } from '@/components/text-field';
import { saveCategory } from '@/data/api';
import { useAppData } from '@/data/data-provider';
import type { Category } from '@/data/model';
import { errorKey, type ErrorKey } from '@/lib/error-message';
import { categoryColors, theme } from '@/theme';

const ICONS = [
  'house',
  'car',
  'lightning',
  'wifi-high',
  'play-circle',
  'basket',
  'barbell',
  'piggy-bank',
  'heartbeat',
  'baby',
  'paw-print',
  'airplane-tilt',
  'graduation-cap',
  'gift',
  'coins',
  'arrows-left-right',
  'dots-three',
] as const satisfies readonly IconName[];

const COLORS = Object.keys(categoryColors) as CategoryColor[];

type Props = {
  /** Null to create one. */
  category: Category | null;
  onSaved: (id: string) => void;
};

export function CategoryEditor({ category, onSaved }: Props) {
  const { t } = useTranslation();
  const { refresh } = useAppData();
  const defaultName = category?.defaultKey ? t(`categories.${category.defaultKey}`) : null;
  const initial = {
    name: category?.name ?? defaultName ?? '',
    icon: category?.icon ?? 'gift',
    color: category?.color ?? 'blue',
  };
  const [name, setName] = useState(initial.name);
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);
  const [missingName, setMissingName] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  const colors = getCategoryColors(color);
  const changed =
    !category || name !== initial.name || icon !== initial.icon || color !== initial.color;

  async function save() {
    if (saving) return;
    const typed = name.trim();
    if (!typed && !defaultName) {
      setMissingName(true);
      return;
    }
    setMissingName(false);
    setSaving(true);
    setError(null);
    try {
      // The default name is not stored: it keeps following the language.
      const stored = !typed || typed === defaultName ? null : typed;
      const id = await saveCategory(category?.id ?? null, { name: stored, icon, color });
      await refresh();
      onSaved(id);
    } catch (cause) {
      setError(errorKey(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card style={styles.card}>
      <TextField
        label={t('categoryEditor.name')}
        value={name}
        onChangeText={setName}
        error={missingName ? t('categoryEditor.nameRequired') : undefined}
        placeholder={defaultName ?? undefined}
        maxLength={30}
        autoFocus={!category}
        returnKeyType="done"
      />
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('categoryEditor.icon')}
        style={styles.grid}>
        {ICONS.map((option) => {
          const selected = option === icon;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={t(`icons.${option}`)}
              accessibilityState={{ checked: selected }}
              onPress={() => setIcon(option)}
              style={[styles.icon, selected && { backgroundColor: colors.bg }]}>
              <Icon
                name={option}
                size={24}
                color={selected ? colors.fg : theme.colors.textMuted}
              />
            </Pressable>
          );
        })}
      </View>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('categoryEditor.color')}
        style={styles.grid}>
        {COLORS.map((option) => {
          const selected = option === color;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={t(`colors.${option}`)}
              accessibilityState={{ checked: selected }}
              onPress={() => setColor(option)}
              style={styles.color}>
              <View style={[styles.ring, selected && styles.ringSelected]}>
                <View style={[styles.dot, { backgroundColor: categoryColors[option].mid }]} />
              </View>
            </Pressable>
          );
        })}
      </View>
      <ErrorText error={error} />
      {changed && <Button small label={t('common.save')} onPress={save} loading={saving} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  icon: {
    width: `${100 / 7}%`,
    height: theme.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.chip,
    borderCurve: 'continuous',
  },
  color: {
    width: `${100 / 6}%`,
    height: theme.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { padding: 3, borderWidth: 2, borderColor: 'transparent', borderRadius: 18 },
  ringSelected: { borderColor: theme.colors.text },
  dot: { width: 24, height: 24, borderRadius: 12 },
});
