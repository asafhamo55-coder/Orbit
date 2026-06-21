import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { MemberCard } from '@/components/MemberCard';
import { PerkCard } from '@/components/PerkCard';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { tenant } = useTenant();
  const subs = useAsync(() => services.subscribers.search(tenant.id, { limit: 1 }), [tenant.id]);
  const perks = useAsync(() => services.perks.list(tenant.id), [tenant.id]);
  const notifs = useAsync(() => services.notifications.list(tenant.id), [tenant.id]);

  const me = subs.data?.rows[0];
  const unread = notifs.data?.filter((n) => !n.read).length ?? 0;

  return (
    <Screen>
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="flex-1 text-2xl font-bold text-ivory">{tenant.artist.tagline}</Text>
        <Pressable onPress={() => router.push('/notifications')} className="relative p-1">
          <Bell size={24} color="#F2ECFF" />
          {unread > 0 ? (
            <View className="absolute end-0 top-0 size-2.5 rounded-full bg-magenta" />
          ) : null}
        </Pressable>
      </View>

      <MemberCard tier={me?.tier ?? 'listener'} points={me?.points ?? 0} />

      <Text className="mb-3 mt-8 text-lg font-bold text-ivory">{t('fan.home.whatsNew')}</Text>
      {perks.data?.slice(0, 3).map((perk) => <PerkCard key={perk.id} perk={perk} />)}

      <View className="mt-2 rounded-2xl border border-cyan/30 bg-cyan/10 p-4">
        <Text className="text-sm text-cyan">{t('common.poweredBy')}</Text>
      </View>
    </Screen>
  );
}
