'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { mergeBrand } from '@orbit/tokens';
import { useTenant } from '@/providers/tenant-provider';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardTitle, CardLabel } from '@/components/ui/card';
import { StatusPill } from '@/components/ui/status-pill';

export default function SettingsPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const tokens = mergeBrand(tenant.brand);
  const [provider, setProvider] = useState<'simulated' | 'llm'>('simulated');

  return (
    <div>
      <PageHeader title={t('console.nav.settings')} subtitle={tenant.displayName} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <CardTitle>Brand</CardTitle>
          <div className="flex flex-wrap gap-2">
            {Object.entries(tokens.colors).map(([k, v]) => (
              <div key={k} className="flex flex-col items-center gap-1">
                <div className="size-10 rounded-md border border-muted/30" style={{ background: v }} />
                <span className="font-mono text-[10px] text-muted">{k}</span>
              </div>
            ))}
          </div>
          <div className="h-2 w-full rounded-pill" style={{ background: 'var(--orbit-gradient-signal)' }} />
        </Card>

        <Card className="flex flex-col gap-4">
          <CardTitle>Agent provider</CardTitle>
          <p className="text-sm text-muted">
            Simulated by default · the real-LLM path is present but off (no keys committed).
          </p>
          <div className="flex gap-2">
            {(['simulated', 'llm'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setProvider(p)}
                className={
                  p === provider
                    ? 'rounded-md bg-magenta/20 px-4 py-2 text-sm font-medium text-ivory'
                    : 'rounded-md border border-muted/30 px-4 py-2 text-sm text-muted hover:text-ivory'
                }
              >
                {p}
              </button>
            ))}
          </div>
          {provider === 'llm' ? (
            <StatusPill tone="warn">Requires enterprise LLM credentials (disabled in demo)</StatusPill>
          ) : (
            <StatusPill tone="ok">Zero external dependencies</StatusPill>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <CardTitle>Feature flags</CardTitle>
          <div className="flex flex-wrap gap-2">
            {Object.entries(tenant.features).map(([k, v]) => (
              <StatusPill key={k} tone={v ? 'ok' : 'neutral'}>
                {k}
              </StatusPill>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col gap-2">
          <CardTitle>Locale & currency</CardTitle>
          <CardLabel>default locale</CardLabel>
          <span className="text-ivory/90">{tenant.defaultLocale}</span>
          <CardLabel>currency</CardLabel>
          <span className="text-ivory/90">{tenant.currency}</span>
        </Card>
      </div>
    </div>
  );
}
