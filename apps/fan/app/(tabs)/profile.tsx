import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LOCALES, localeLabel } from '@orbit/i18n';
import { Screen } from '@/components/Screen';
import { Pill } from '@/components/Pill';
import { Button } from '@/components/Button';
import { useTenant } from '@/providers/tenant';
import { useLocale } from '@/lib/use-locale';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { tenant, tenants, setTenant } = useTenant();
  const { locale, setLocale } = useLocale();

  return (
    <Screen>
      <Text className="mb-4 text-2xl font-bold text-ivory">Profile</Text>

      <Text className="mb-2 text-xs uppercase text-muted">{t('common.language')}</Text>
      <View className="mb-6 flex-row gap-2">
        {LOCALES.map((l) => (
          <Pressable
            key={l}
            onPress={() => setLocale(l)}
            className={`rounded-full px-4 py-2 ${l === locale ? 'bg-magenta' : 'border border-muted/30'}`}
          >
            <Text className={l === locale ? 'font-semibold text-void' : 'text-muted'}>
              {localeLabel(l)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mb-2 text-xs uppercase text-muted">Network</Text>
      <View className="mb-6 gap-2">
        {tenants.map((tn) => (
          <Pressable
            key={tn.id}
            onPress={() => setTenant(tn.id)}
            className={`flex-row items-center justify-between rounded-2xl border p-4 ${
              tn.id === tenant.id ? 'border-magenta bg-panel/80' : 'border-muted/20'
            }`}
          >
            <Text className="text-base font-semibold text-ivory">{tn.displayName}</Text>
            {tn.id === tenant.id ? <Pill tone="ok">active</Pill> : <Text className="text-muted">{tn.currency}</Text>}
          </Pressable>
        ))}
      </View>

      <View className="mb-4">
        <Button label="Replay onboarding (eSIM activation)" variant="outline" onPress={() => router.push('/onboarding')} />
      </View>

      <Pill tone="muted">eSIM-only · cancel anytime · money-back trial</Pill>
    </Screen>
  );
}
