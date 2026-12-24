import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { CategoryGrid } from '@/components/category-grid';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useAppData } from '@/data/data-provider';

import { CategoryEditor } from './category-editor';

export function Categories() {
  const { t } = useTranslation();
  const { data } = useAppData();
  // A category id, 'new', or nothing open.
  const [open, setOpen] = useState<string | null>(null);
  const category = data.categories.find(({ id }) => id === open) ?? null;

  return (
    <Screen inSheet>
      <ScreenHeader title={t('categoryEditor.title')} />
      <CategoryGrid
        categories={data.categories}
        selected={open}
        onSelect={(id) => setOpen(id === open ? null : id)}
      />
      {(category || open === 'new') && (
        // The key starts again from the values of the category just opened.
        <CategoryEditor key={open} category={category} onSaved={setOpen} />
      )}
      {open !== 'new' && (
        <View style={styles.footer}>
          <Button label={t('categoryEditor.new')} onPress={() => setOpen('new')} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ footer: { marginTop: 'auto' } });
