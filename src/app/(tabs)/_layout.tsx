import { router, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { theme } from '@/theme';

const BAR_HEIGHT = 66;

function tabIcon(name: IconName) {
  return function TabIcon({ color }: { color: unknown }) {
    return <Icon name={name} color={String(color)} />;
  };
}

function AddIcon() {
  return (
    <View style={styles.add}>
      <Icon name="plus" size={24} color={theme.colors.onPrimary} />
    </View>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.text,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: [styles.bar, { height: BAR_HEIGHT + bottom }],
        sceneStyle: { backgroundColor: theme.colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), tabBarIcon: tabIcon('house') }} />
      <Tabs.Screen
        name="calendar"
        options={{ title: t('tabs.calendar'), tabBarIcon: tabIcon('calendar-blank') }}
      />
      <Tabs.Screen
        name="add"
        // The button opens a form on top of the tabs: it is not a tab of its own.
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            router.push('/movement');
          },
        }}
        options={{
          title: t('tabs.add'),
          tabBarAccessibilityLabel: t('tabs.add'),
          // tabBarShowLabel would only apply while this tab is open.
          tabBarLabel: () => null,
          tabBarIcon: AddIcon,
          tabBarIconStyle: styles.addIcon,
        }}
      />
      <Tabs.Screen
        name="together"
        options={{ title: t('tabs.together'), tabBarIcon: tabIcon('users') }}
      />
      <Tabs.Screen name="year" options={{ title: t('tabs.year'), tabBarIcon: tabIcon('chart-bar') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: theme.colors.card, borderTopWidth: 0, paddingTop: 8, elevation: 0 },
  label: { fontFamily: fonts.semiBold, fontSize: theme.text.caption },
  addIcon: { width: 52, height: 52 },
  add: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
  },
});
