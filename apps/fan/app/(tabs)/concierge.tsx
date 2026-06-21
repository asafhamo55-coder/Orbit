import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { AgentStep } from '@orbit/domain';
import { Screen } from '@/components/Screen';
import { useTenant } from '@/providers/tenant';
import { runtime } from '@/lib/agent-runtime';

function stepText(step: AgentStep): string {
  const p = step.payload as Record<string, unknown>;
  if (step.kind === 'thought' || step.kind === 'message') return String(p.text ?? '');
  if (step.kind === 'tool_call') return `→ ${String(p.tool)}`;
  if (step.kind === 'tool_result') return `✓ ${String(p.tool)}`;
  return '';
}

export default function ConciergeScreen() {
  const { t } = useTranslation();
  const { tenant } = useTenant();
  const [prompt, setPrompt] = useState('');
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!prompt.trim()) return;
    setSteps([]);
    setBusy(true);
    const handle = runtime.run('fan-concierge', { prompt }, { surface: 'fan', tenantId: tenant.id });
    setPrompt('');
    for await (const step of handle.stream) {
      setSteps((prev) => [...prev, step]);
      if (step.kind === 'approval') handle.approve();
    }
    setBusy(false);
  }

  return (
    <Screen>
      <Text className="mb-1 text-2xl font-bold text-ivory">{t('fan.concierge.title')}</Text>
      <Text className="mb-4 text-sm text-muted">{tenant.artist.name}</Text>

      <View className="mb-4 min-h-[160px] rounded-2xl border border-muted/20 bg-panel/80 p-4">
        {steps.length === 0 ? (
          <Text className="text-sm text-muted">{t('fan.concierge.placeholder')}</Text>
        ) : (
          steps.map((s, i) => (
            <Text
              key={i}
              className={
                s.kind === 'message' ? 'mb-2 text-base text-ivory' : 'mb-1 text-xs text-muted'
              }
            >
              {stepText(s)}
            </Text>
          ))
        )}
        {busy ? <Text className="mt-2 text-xs text-cyan">{t('agents.thinking')}</Text> : null}
      </View>

      <View className="flex-row items-center gap-2">
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          placeholder={t('fan.concierge.placeholder')}
          placeholderTextColor="#9A8CB8"
          className="flex-1 rounded-full border border-muted/30 bg-void px-4 py-3 text-ivory"
        />
        <Pressable onPress={send} className="rounded-full bg-magenta px-5 py-3" disabled={busy}>
          <Text className="font-semibold text-void">{t('fan.concierge.send')}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
