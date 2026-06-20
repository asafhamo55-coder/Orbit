'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Wand2 } from 'lucide-react';
import { services } from '@/lib/services';
import { useUiStore } from '@/lib/ui-store';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

export default function TenantsPage() {
  const t = useTranslations();
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);
  const { data, isLoading } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => services.tenants.list(),
  });

  function startWizard() {
    setAgent('tenant-onboarding');
    toggle(true);
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.tenants.title')} subtitle={t('console.tenants.subtitle')} />
        <Button onClick={startWizard} className="gap-2">
          <Wand2 className="size-4" />
          {t('console.tenants.createWithAgent')}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted">{t('common.loading')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data!.map((tn) => (
            <Card key={tn.id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold">{tn.displayName}</span>
                <StatusPill tone="ok">{tn.country}</StatusPill>
              </div>
              <p className="text-sm text-muted">{tn.artist.tagline}</p>
              <div className="flex flex-wrap gap-2 font-mono text-[11px] uppercase text-muted">
                <span>{tn.defaultLocale}</span>
                <span>·</span>
                <span>{tn.currency}</span>
                <span>·</span>
                <span>{tn.network.rats.join('/')}</span>
              </div>
              <div
                className="mt-1 h-1.5 w-full rounded-pill"
                style={{ background: 'var(--orbit-gradient-signal)' }}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
