import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { mergeBrand } from '@orbit/tokens';
import { useTenant } from '@/providers/tenant';
import { SignalBars } from './SignalBars';

/** The wow-factor animated member card on Home (§11.1). */
export function MemberCard({ tier, points }: { tier: string; points: number }) {
  const { t } = useTranslation();
  const { tenant } = useTenant();
  const gradient = mergeBrand(tenant.brand).gradients.signal;

  return (
    <LinearGradient
      colors={gradient as [string, string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 22 }}
    >
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-xs font-semibold uppercase text-void/70">
            {t('common.poweredBy')}
          </Text>
          <Text className="mt-1 text-2xl font-bold text-void">{tenant.displayName}</Text>
        </View>
        <SignalBars color="rgba(11,6,20,0.85)" />
      </View>

      <View className="mt-10 flex-row items-end justify-between">
        <View>
          <Text className="text-[11px] font-semibold uppercase text-void/70">
            {t('fan.home.tier')}
          </Text>
          <Text className="text-lg font-bold text-void">{tier.replace('_', ' ')}</Text>
        </View>
        <View className="items-end">
          <Text className="text-[11px] font-semibold uppercase text-void/70">
            {t('fan.home.points')}
          </Text>
          <Text className="text-lg font-bold text-void">{points.toLocaleString()}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}
