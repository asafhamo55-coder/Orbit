import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Home, Gift, Gauge, Sparkles, User } from 'lucide-react-native';

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#140C26',
          borderTopColor: 'rgba(154,140,184,0.2)',
        },
        tabBarActiveTintColor: '#FF2E97',
        tabBarInactiveTintColor: '#9A8CB8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('fan.home.title'), tabBarIcon: ({ color }) => <Home size={22} color={color} /> }}
      />
      <Tabs.Screen
        name="perks"
        options={{ title: t('fan.perks.title'), tabBarIcon: ({ color }) => <Gift size={22} color={color} /> }}
      />
      <Tabs.Screen
        name="plan"
        options={{ title: 'Plan', tabBarIcon: ({ color }) => <Gauge size={22} color={color} /> }}
      />
      <Tabs.Screen
        name="concierge"
        options={{ title: t('fan.concierge.title'), tabBarIcon: ({ color }) => <Sparkles size={22} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color }) => <User size={22} color={color} /> }}
      />
    </Tabs>
  );
}
