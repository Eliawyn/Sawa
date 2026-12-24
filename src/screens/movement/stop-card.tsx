import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { nextOccurrence } from '@/calculations/occurrences';
import { addDays } from '@/calculations/dates';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ErrorText } from '@/components/error-text';
import { deleteMovement, stopMovement } from '@/data/api';
import { useAppData } from '@/data/data-provider';
import type { Movement } from '@/data/model';
import { versionsOf } from '@/data/versions';
import { errorKey, type ErrorKey } from '@/lib/error-message';

export function StopCard({ movement }: { movement: Movement }) {
  const { t } = useTranslation();
  const { data, today, refresh } = useAppData();
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState<'stop' | 'delete' | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);

  const ended = versionsOf(data.movements, movement.id).every(
    (version) => nextOccurrence(version, addDays(today, 1)) === null,
  );

  async function run(action: 'stop' | 'delete') {
    if (running) return;
    setRunning(action);
    setError(null);
    try {
      if (action === 'stop') await stopMovement(data.movements, movement.id, today);
      else await deleteMovement(data.movements, movement.id);
      // Closes first: the form has nothing to show once the movement is gone.
      router.back();
      await refresh();
    } catch (cause) {
      setError(errorKey(cause));
      setRunning(null);
    }
  }

  if (!open) {
    return <Button variant="link" label={t('movement.stop')} onPress={() => setOpen(true)} />;
  }
  return (
    <Card background="partner">
      <AppText variant="section">{t('movement.stopTitle')}</AppText>
      <AppText variant="small">{t(ended ? 'movement.ended' : 'movement.stopText')}</AppText>
      <ErrorText error={error} />
      {!ended && (
        <Button
          small
          label={t('movement.stopNow')}
          onPress={() => run('stop')}
          loading={running === 'stop'}
        />
      )}
      <Button
        small
        variant="danger"
        label={t('movement.delete')}
        onPress={() => run('delete')}
        loading={running === 'delete'}
      />
      <Button small variant="plain" label={t('common.cancel')} onPress={() => setOpen(false)} />
    </Card>
  );
}
