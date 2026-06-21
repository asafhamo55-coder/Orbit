import { Text, View } from 'react-native';

type Tone = 'ok' | 'warn' | 'muted';

const TONES: Record<Tone, string> = {
  ok: 'bg-cyan/15',
  warn: 'bg-gold/15',
  muted: 'bg-muted/15',
};
const TEXT: Record<Tone, string> = {
  ok: 'text-cyan',
  warn: 'text-gold',
  muted: 'text-muted',
};

export function Pill({ tone = 'muted', children }: { tone?: Tone; children: string }) {
  return (
    <View className={`self-start rounded-full px-3 py-1 ${TONES[tone]}`}>
      <Text className={`text-[11px] font-semibold uppercase ${TEXT[tone]}`}>{children}</Text>
    </View>
  );
}
