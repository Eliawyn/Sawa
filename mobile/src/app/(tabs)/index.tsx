import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { IconButton } from '@/components/icon-button';
import { EmptyTab } from '@/screens/empty-tab';

export default function HomeRoute() {
  const { t } = useTranslation();
  return (
    <EmptyTab
      title="tabs.home"
      action={
        <IconButton
          icon="user"
          label={t('profile.title')}
          background="me"
          onPress={() => router.push('/profile')}
        />
      }
    />
  );
}
