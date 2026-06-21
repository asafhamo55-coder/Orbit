import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { FanTier } from '@orbit/domain';
import { Screen } from '@/components/Screen';
import { PerkCard } from '@/components/PerkCard';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

const ORDER: FanTier[] = ['listener', 'regular', 'superfan', 'inner_circle'];
// Demo viewer tier — perks above this are shown as locked.
const VIEWER_TIER: FanTier = 'regular';

export default function PerksScreen() {
  const { t } = useTranslation();
  const { tenant } = useTenant();
  const perks = useAsync(() => services.perks.list(tenant.id), [tenant.id]);

  return (
    <Screen>
      <Text className="mb-4 text-2xl font-bold text-ivory">{t('fan.perks.title')}</Text>
      {perks.data?.map((perk) => (
        <PerkCard
          key={perk.id}
          perk={perk}
          locked={ORDER.indexOf(perk.tierRequired) > ORDER.indexOf(VIEWER_TIER)}
        />
      ))}
    </Screen>
  );
}
