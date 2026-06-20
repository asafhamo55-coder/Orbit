'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Wand2 } from 'lucide-react';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { formatCurrency } from '@/lib/format';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { KpiCard } from '@/components/ui/kpi-card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

export default function BillingPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const locale = useUiStore((s) => s.locale);
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);

  const rev = useQuery({ queryKey: ['revenue', tenant.id], queryFn: () => services.billing.revenue(tenant.id) });
  const inv = useQuery({
    queryKey: ['invoices', tenant.id],
    queryFn: () => services.billing.invoices(tenant.id, { limit: 15 }),
  });

  const fmt = (n: number) => formatCurrency(n, tenant.currency, locale);

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.nav.billing')} subtitle="Read-only · no real payments" />
        <Button variant="outline" className="gap-2" onClick={() => { setAgent('billing'); toggle(true); }}>
          <Wand2 className="size-4" /> {t('console.copilot')}
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="MRR" value={rev.data ? fmt(rev.data.mrr) : '—'} />
        <KpiCard label="ARPU" value={rev.data ? fmt(rev.data.arpu) : '—'} />
        <KpiCard label="Settlement → host" value={rev.data ? fmt(rev.data.settlementToHost) : '—'} />
        <KpiCard label="Active subs" value={rev.data ? String(rev.data.activeSubs) : '—'} />
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr className="border-b border-muted/20">
              <th className="py-2 text-start font-mono text-[11px] font-normal uppercase">Invoice</th>
              <th className="py-2 text-start font-mono text-[11px] font-normal uppercase">Period</th>
              <th className="py-2 text-end font-mono text-[11px] font-normal uppercase">Amount</th>
              <th className="py-2 text-end font-mono text-[11px] font-normal uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {inv.data?.rows.map((i) => (
              <tr key={i.id} className="border-b border-muted/10">
                <td className="py-2.5 font-mono text-xs text-muted">{i.id}</td>
                <td className="py-2.5 text-ivory/90">{i.period}</td>
                <td className="py-2.5 text-end text-ivory/90">{fmt(i.amount)}</td>
                <td className="py-2.5 text-end">
                  <StatusPill tone={i.status === 'paid' ? 'ok' : i.status === 'overdue' ? 'bad' : 'warn'}>
                    {i.status}
                  </StatusPill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
