import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { MemberCard } from '@/components/MemberCard';
import { PerkCard } from '@/components/PerkCard';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { tenant } = useTenant();
  const subs = useAsync(() => services.subscribers.search(tenant.id, { limit: 1 }), [tenant.id]);
  const perks = useAsync(() => services.perks.list(tenant.id), [tenant.id]);

  const me = subs.data?.rows[0];

  return (
    <Screen>
      <Text className="mb-4 text-2xl font-bold text-ivory">{tenant.artist.tagline}</Text>

      <MemberCard tier={me?.tier ?? 'listener'} points={me?.points ?? 0} />

      <Text className="mb-3 mt-8 text-lg font-bold text-ivory">{t('fan.home.whatsNew')}</Text>
      {perks.data?.slice(0, 3).map((perk) => <PerkCard key={perk.id} perk={perk} />)}

      <View className="mt-2 rounded-2xl border border-cyan/30 bg-cyan/10 p-4">
        <Text className="text-sm text-cyan">{t('common.poweredBy')}</Text>
      </View>
    </Screen>
  );
}
