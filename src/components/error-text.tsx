import { useTranslation } from 'react-i18next';

import type { ErrorKey } from '@/lib/error-message';

import { AppText } from './app-text';

export function ErrorText({ error }: { error: ErrorKey | null }) {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <AppText variant="small" color="danger" accessibilityRole="alert">
      {t(error, { count: 0 })}
    </AppText>
  );
}
