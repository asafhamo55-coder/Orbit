import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Notification } from '@orbit/domain';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

const TONE: Record<string, 'ok' | 'warn' | 'muted'> = {
  usage_alert: 'warn',
  billing_reminder: 'warn',
  announcement: 'ok',
  perk_drop: 'ok',
  port_update: 'muted',
  activation: 'ok',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { tenant } = useTenant();
  const items = useAsync(() => services.notifications.list(tenant.id), [tenant.id]);

  return (
    <Screen>
      <Text className="mb-4 text-2xl font-bold text-ivory">Notifications</Text>
      {items.data?.length === 0 ? <Text className="text-muted">You're all caught up.</Text> : null}
      {items.data?.map((n: Notification) => (
        <View key={n.id} className="mb-3 rounded-2xl border border-muted/20 bg-panel/80 p-4">
          <View className="mb-1 flex-row items-center justify-between">
            <Pill tone={TONE[n.kind] ?? 'muted'}>{n.kind.replace('_', ' ')}</Pill>
            {!n.read ? <View className="size-2 rounded-full bg-magenta" /> : null}
          </View>
          <Text className="text-base font-bold text-ivory">{n.title}</Text>
          <Text className="mt-1 text-sm text-muted">{n.body}</Text>
        </View>
      ))}
      <View className="mt-2">
        <Button label="Close" variant="outline" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
