import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useAppData } from '@/data/data-provider';
import { isStarterKey } from '@/data/starters';

import { MovementForm } from './movement-form';

/** Without a parameter, adds. With `id`, edits. With `starter`, completes the guided start. */
export function MovementScreen() {
  const { t } = useTranslation();
  const { id, starter } = useLocalSearchParams<{ id?: string; starter?: string }>();
  const { data } = useAppData();

  if (!id) return <MovementForm starter={isStarterKey(starter) ? starter : undefined} />;

  const movement = data.movements.find((other) => other.id === id);
  if (movement) return <MovementForm movement={movement} />;
  // Deleted from another phone.
  return (
    <Screen inSheet>
      <ScreenHeader title={t('movement.editTitle')} />
      <Card>
        <AppText>{t('movement.notFound')}</AppText>
      </Card>
    </Screen>
  );
}
