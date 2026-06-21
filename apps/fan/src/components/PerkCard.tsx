import { Text, View } from 'react-native';
import type { Perk } from '@orbit/domain';
import { Pill } from './Pill';

export function PerkCard({ perk, locked }: { perk: Perk; locked?: boolean }) {
  return (
    <View className="mb-3 rounded-2xl border border-muted/20 bg-panel/80 p-4">
      <View className="flex-row items-center justify-between">
        <Pill tone={locked ? 'warn' : 'ok'}>{perk.type.replace('_', ' ')}</Pill>
        {locked ? <Text className="text-xs text-muted">🔒 {perk.tierRequired.replace('_', ' ')}</Text> : null}
      </View>
      <Text className="mt-2 text-base font-bold text-ivory">{perk.title}</Text>
      <Text className="mt-1 text-sm text-muted">{perk.description}</Text>
    </View>
  );
}
