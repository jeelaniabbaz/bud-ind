import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, LogBox, View } from 'react-native';

// Silence Expo Go limitation warnings — Buddo only uses LOCAL scheduled
// notifications (not remote push), so the "remote notifications removed from
// Expo Go" warning is irrelevant for our usage. Dev builds don't show it.
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

import './src/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useUserStore } from './src/store/userStore';
import { theme } from './src/theme';
import { scheduleAllGreetings } from './src/services/notifications';
import { partnerFromFamily } from './src/utils/greetings';
import { WelcomeDisclaimer } from './src/components/WelcomeDisclaimer';

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const hydrate = useUserStore((s) => s.hydrate);
  const refreshPremiumFromReceipts = useUserStore(
    (s) => s.refreshPremiumFromReceipts
  );
  const profile = useUserStore((s) => s.profile);
  const child = useUserStore((s) => s.child);
  const prefs = useUserStore((s) => s.notificationPrefs);
  const familyMembers = useUserStore((s) => s.familyMembers);
  const feeds = useUserStore((s) => s.feeds);
  const sleeps = useUserStore((s) => s.sleeps);
  const diapers = useUserStore((s) => s.diapers);

  useEffect(() => {
    hydrate()
      .then(() => refreshPremiumFromReceipts())
      .finally(() => setHydrated(true));
  }, [hydrate, refreshPremiumFromReceipts]);

  useEffect(() => {
    if (!hydrated || !profile || !child) return;
    const lastLogIso = [feeds[0]?.startedAt, sleeps[0]?.startedAt, diapers[0]?.at]
      .filter(Boolean)
      .sort()
      .pop();
    scheduleAllGreetings({
      profile,
      child,
      prefs,
      partner: partnerFromFamily(familyMembers),
      lastLogAt: lastLogIso ? new Date(lastLogIso) : null,
    }).catch(() => {});
  }, [
    hydrated,
    profile?.languageCode,
    profile?.countryCode,
    profile?.name,
    child?.id,
    child?.dueDate,
    child?.birthDate,
    child?.name,
    prefs,
    familyMembers,
  ]);

  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <RootNavigator />
        <WelcomeDisclaimer />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
