import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/Screen';
import { Pill } from '@/components/Pill';
import { Button } from '@/components/Button';
import { UsageBars } from '@/components/UsageBars';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

function UsageRing({ label, used, total }: { label: string; used: number; total: number | 'unlimited' }) {
  const pct = total === 'unlimited' ? 0.4 : Math.min(1, used / Math.max(1, total));
  return (
    <View className="flex-1 items-center rounded-2xl border border-muted/20 bg-panel/80 p-4">
      <Text className="text-xs uppercase text-muted">{label}</Text>
      <Text className="mt-2 text-xl font-bold text-ivory">
        {total === 'unlimited' ? '∞' : `${Math.round(used)}/${total}`}
      </Text>
      <View className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-void">
        <View className="h-full rounded-full bg-magenta" style={{ width: `${Math.round(pct * 100)}%` }} />
      </View>
    </View>
  );
}

export default function PlanScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { tenant } = useTenant();
  const plans = useAsync(() => services.catalog.plans(tenant.id), [tenant.id]);
  const subs = useAsync(() => services.subscribers.search(tenant.id, { limit: 1 }), [tenant.id]);
  const subId = subs.data?.rows[0]?.id;
  const history = useAsync(
    () => (subId ? services.subscribers.usageHistory(tenant.id, subId, 30) : Promise.resolve([])),
    [tenant.id, subId],
  );

  const plan = plans.data?.find((p) => p.audience === 'fan') ?? plans.data?.[0];
  const usage = subs.data?.rows[0]?.usage;

  return (
    <Screen>
      <Text className="mb-4 text-2xl font-bold text-ivory">{plan?.name ?? '—'}</Text>

      {plan ? (
        <View className="mb-6 rounded-2xl border border-magenta/30 bg-panel/80 p-5">
          <Text className="text-4xl font-bold text-ivory">
            {fmt(plan.priceMonthly, plan.currency)}
            <Text className="text-base text-muted"> /mo</Text>
          </Text>
          <View className="mt-2 flex-row gap-2">
            <Pill tone="ok">flat price</Pill>
            <Pill tone="muted">no overage</Pill>
          </View>
          <Text className="mt-3 text-sm text-muted">
            {t('common.poweredBy')} · spend cap visible, no surprise bills.
          </Text>
        </View>
      ) : null}

      <View className="flex-row gap-3">
        <UsageRing label="Data" used={usage?.dataGbUsed ?? 0} total={plan?.allowances.dataGb ?? 'unlimited'} />
        <UsageRing label="Voice" used={usage?.voiceMinUsed ?? 0} total={plan?.allowances.voiceMin ?? 'unlimited'} />
        <UsageRing label="SMS" used={usage?.smsUsed ?? 0} total={plan?.allowances.sms ?? 'unlimited'} />
      </View>

      <View className="mt-6 rounded-2xl border border-muted/20 bg-panel/80 p-4">
        <Text className="mb-3 text-xs uppercase text-muted">Daily data · last 30 days</Text>
        <UsageBars values={(history.data ?? []).map((p) => p.dataGb)} />
      </View>

      <View className="mt-5">
        <Button label="View bill details" variant="outline" onPress={() => router.push('/billing')} />
      </View>
    </Screen>
  );
}
