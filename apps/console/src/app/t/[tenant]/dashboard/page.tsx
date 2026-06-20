'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { services } from '@/lib/services';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { KpiCard } from '@/components/ui/kpi-card';
import { Card, CardTitle } from '@/components/ui/card';
import { StatusPill } from '@/components/ui/status-pill';
import { PageHeader } from '@/components/ui/page-header';
import { ArpuChart } from '@/components/charts/arpu-chart';

export default function DashboardPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const locale = useUiStore((s) => s.locale);

  const kpis = useQuery({
    queryKey: ['kpis', tenant.id],
    queryFn: () => services.analytics.kpis(tenant.id),
  });
  const net = useQuery({
    queryKey: ['network', tenant.id],
    queryFn: () => services.network.config(tenant.id),
  });

  const statusTone =
    net.data?.status === 'connected' ? 'ok' : net.data?.status === 'degraded' ? 'warn' : 'neutral';

  return (
    <div>
      <PageHeader
        title={t('console.dashboard.title')}
        subtitle={t('console.dashboard.subtitle', { tenant: tenant.displayName })}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label={t('console.dashboard.activeSubs')}
          value={kpis.isLoading ? '—' : formatNumber(kpis.data!.activeSubs, locale)}
        />
        <KpiCard
          label={t('console.dashboard.mrr')}
          value={kpis.isLoading ? '—' : formatCurrency(kpis.data!.mrr, tenant.currency, locale)}
        />
        <KpiCard
          label={t('console.dashboard.arpu')}
          value={kpis.isLoading ? '—' : formatCurrency(kpis.data!.arpu, tenant.currency, locale)}
        />
        <KpiCard
          label={t('console.dashboard.churn')}
          value={kpis.isLoading ? '—' : formatPercent(kpis.data!.churnRate, locale)}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>{t('console.dashboard.arpu')}</CardTitle>
          <div className="mt-4 h-64">
            <ArpuChart tenantId={tenant.id} />
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <CardTitle>{t('console.dashboard.networkStatus')}</CardTitle>
          {net.isLoading ? (
            <span className="text-sm text-muted">{t('common.loading')}</span>
          ) : (
            <>
              <StatusPill tone={statusTone}>{net.data!.status}</StatusPill>
              <dl className="flex flex-col gap-2 text-sm">
                <Row k="Host" v={net.data!.hostMno} />
                <Row k="RAT" v={net.data!.rats.join(' · ')} />
                <Row k="APN" v={net.data!.apn} />
                <Row k="Roaming" v={net.data!.roaming.regions.join(', ') || '—'} />
              </dl>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">{k}</dt>
      <dd className="truncate text-ivory/90">{v}</dd>
    </div>
  );
}
