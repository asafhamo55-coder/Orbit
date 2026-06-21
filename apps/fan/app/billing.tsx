import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Invoice } from '@orbit/domain';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

export default function BillingScreen() {
  const router = useRouter();
  const { tenant } = useTenant();
  const invoices = useAsync(() => services.billing.invoices(tenant.id, { limit: 8 }), [tenant.id]);

  return (
    <Screen>
      <Text className="mb-1 text-2xl font-bold text-ivory">Bill details</Text>
      <Text className="mb-4 text-sm text-muted">Itemized & transparent — flat price, no overage lines.</Text>

      <View className="mb-5 rounded-2xl border border-muted/20 bg-panel/80 p-4">
        <Text className="text-xs uppercase text-muted">Payment method</Text>
        <Text className="mt-1 text-ivory">Visa •••• 4242</Text>
      </View>

      <Text className="mb-2 text-xs uppercase text-muted">Payment history</Text>
      {invoices.data?.rows.map((inv: Invoice) => (
        <View key={inv.id} className="mb-2 flex-row items-center justify-between rounded-2xl border border-muted/15 px-4 py-3">
          <View>
            <Text className="text-ivory">{inv.period}</Text>
            <Text className="font-mono text-[11px] text-muted">{inv.id}</Text>
          </View>
          <View className="items-end gap-1">
            <Text className="font-bold text-ivory">{fmt(inv.amount, inv.currency)}</Text>
            <Pill tone={inv.status === 'paid' ? 'ok' : inv.status === 'overdue' ? 'warn' : 'muted'}>{inv.status}</Pill>
          </View>
        </View>
      ))}

      <View className="mt-4">
        <Button label="Close" variant="outline" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
