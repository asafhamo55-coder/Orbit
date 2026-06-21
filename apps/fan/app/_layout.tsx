import '../global.css';
import '@/lib/i18n';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TenantProvider } from '@/providers/tenant';

export default function RootLayout() {
  useEffect(() => {
    // No-op placeholder for future font loading / splash control.
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TenantProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B0614' } }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </TenantProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
