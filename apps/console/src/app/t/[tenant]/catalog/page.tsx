'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Wand2, Infinity as InfinityIcon } from 'lucide-react';
import type { Allowance } from '@orbit/domain';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { formatCurrency } from '@/lib/format';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardLabel } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

function allowance(a: Allowance) {
  return a === 'unlimited' ? '∞' : String(a);
}

export default function CatalogPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const locale = useUiStore((s) => s.locale);
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);

  const plans = useQuery({ queryKey: ['plans', tenant.id], queryFn: () => services.catalog.plans(tenant.id) });
  const passes = useQuery({
    queryKey: ['travel', tenant.id],
    queryFn: () => services.catalog.travelPasses(tenant.id),
  });

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.nav.catalog')} subtitle="Fixed-price, all-inclusive plans — no overage by design." />
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => {
            setAgent('pricing');
            toggle(true);
          }}
        >
          <Wand2 className="size-4" /> {t('console.copilot')}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.data?.map((p) => (
          <Card key={p.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold">{p.name}</span>
              <StatusPill tone="neutral">{p.audience}</StatusPill>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-bold orbit-gradient-text">
                {formatCurrency(p.priceMonthly, p.currency, locale)}
              </span>
              <span className="text-xs text-muted">/mo</span>
            </div>
            <dl className="flex flex-col gap-1.5 text-sm text-ivory/90">
              <li className="flex items-center justify-between">
                <span className="text-muted">Data</span>
                <span className="flex items-center gap-1">
                  {p.allowances.dataGb === 'unlimited' ? <InfinityIcon className="size-4" /> : `${allowance(p.allowances.dataGb)} GB`}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted">Voice</span>
                <span>{allowance(p.allowances.voiceMin)}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted">SMS</span>
                <span>{allowance(p.allowances.sms)}</span>
              </li>
            </dl>
            {p.zeroRated?.length ? (
              <StatusPill tone="ok">zero-rated: {p.zeroRated.join(', ')}</StatusPill>
            ) : null}
          </Card>
        ))}
      </div>

      <h2 className="mb-3 mt-8 font-display text-lg font-semibold">Travel passes</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {passes.data?.map((p) => (
          <Card key={p.id} className="flex flex-col gap-2">
            <CardLabel>{p.scope.type}</CardLabel>
            <span className="font-display font-bold">{p.name}</span>
            <span className="font-display text-2xl font-bold">
              {formatCurrency(p.price, p.currency, locale)}
            </span>
            <span className="text-xs text-muted">
              {p.duration} · {p.dataGb === 'unlimited' ? '∞' : `${p.dataGb}GB`} · {p.includes.join('/')}
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}
