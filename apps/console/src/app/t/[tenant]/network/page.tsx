'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Wand2, Radio } from 'lucide-react';
import type { MockHealth } from '@orbit/domain';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardTitle, CardLabel } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

export default function NetworkPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const qc = useQueryClient();
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);
  const [health, setHealth] = useState<MockHealth | null>(null);

  const cfg = useQuery({
    queryKey: ['network', tenant.id],
    queryFn: () => services.network.config(tenant.id),
  });

  const test = useMutation({
    mutationFn: () => services.network.testConnection(tenant.id),
    onSuccess: setHealth,
  });

  const toggle5g = useMutation({
    mutationFn: (next: ('4G' | '5G')[]) =>
      services.network.updateConfig(tenant.id, { rats: next }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['network', tenant.id] }),
  });

  function assist() {
    setAgent('network-config');
    toggle(true);
  }

  const has5g = cfg.data?.rats.includes('5G');

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.network.title')} subtitle={t('console.network.subtitle')} />
        <Button onClick={assist} variant="outline" className="gap-2">
          <Wand2 className="size-4" />
          {t('console.copilot')}
        </Button>
      </div>

      {cfg.isLoading ? (
        <p className="text-sm text-muted">{t('common.loading')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle>{cfg.data!.hostMno}</CardTitle>
              <StatusPill tone={cfg.data!.status === 'connected' ? 'ok' : 'warn'}>
                {cfg.data!.status}
              </StatusPill>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field label="APN" value={cfg.data!.apn} />
              <Field label="RAT" value={cfg.data!.rats.join(' · ')} />
              <Field
                label="Voice"
                value={cfg.data!.voice.enabled ? cfg.data!.voice.tech : 'off'}
              />
              <Field label="SMS" value={cfg.data!.sms.enabled ? 'on' : 'off'} />
              <Field
                label="Roaming"
                value={cfg.data!.roaming.regions.join(', ') || 'off'}
              />
              <Field label="Data €/GB" value={String(cfg.data!.wholesaleRateCard.dataPerGb)} />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-muted/20 pt-4">
              <Button
                variant="outline"
                onClick={() => toggle5g.mutate(has5g ? ['4G'] : ['4G', '5G'])}
                disabled={toggle5g.isPending}
                className="gap-2"
              >
                <Radio className="size-4" />
                {has5g ? 'Disable 5G' : 'Enable 5G'}
              </Button>
              <Button onClick={() => test.mutate()} disabled={test.isPending}>
                {test.isPending ? t('common.loading') : t('console.network.testConnection')}
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <CardTitle>{t('console.network.testConnection')}</CardTitle>
            {health ? (
              <>
                <StatusPill tone={health.ok ? 'ok' : 'bad'}>
                  {health.ok ? 'reachable' : 'unreachable'}
                </StatusPill>
                <p className="text-sm text-ivory/90">{health.message}</p>
                <p className="font-mono text-xs text-muted">latency {health.latencyMs}ms</p>
              </>
            ) : (
              <p className="text-sm text-muted">{t('common.empty')}</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <CardLabel>{label}</CardLabel>
      <span className="text-sm text-ivory/90">{value}</span>
    </div>
  );
}
