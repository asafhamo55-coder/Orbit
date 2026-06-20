'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { StatusPill } from '@/components/ui/status-pill';

const TIER_TONE = {
  listener: 'neutral',
  regular: 'neutral',
  superfan: 'warn',
  inner_circle: 'ok',
} as const;

export default function SubscribersPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const locale = useUiStore((s) => s.locale);
  const [q, setQ] = useState('');

  const res = useQuery({
    queryKey: ['subscribers', tenant.id, q],
    queryFn: () => services.subscribers.search(tenant.id, { q, limit: 30 }),
  });

  return (
    <div>
      <PageHeader title={t('console.nav.subscribers')} subtitle="Subscriber-360" />
      <div className="mb-4 flex items-center gap-2 rounded-md border border-muted/30 bg-void px-3 py-2">
        <Search className="size-4 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or number…"
          className="w-full bg-transparent text-sm text-ivory outline-none placeholder:text-muted/60"
        />
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr className="border-b border-muted/20">
              <th className="py-2 text-start font-mono text-[11px] font-normal uppercase">Name</th>
              <th className="py-2 text-start font-mono text-[11px] font-normal uppercase">Number</th>
              <th className="py-2 text-start font-mono text-[11px] font-normal uppercase">Tier</th>
              <th className="py-2 text-end font-mono text-[11px] font-normal uppercase">Points</th>
            </tr>
          </thead>
          <tbody>
            {res.data?.rows.map((s) => (
              <tr key={s.id} className="border-b border-muted/10">
                <td className="py-2.5 text-ivory/90">{s.name}</td>
                <td className="py-2.5 font-mono text-xs text-muted">{s.msisdn}</td>
                <td className="py-2.5">
                  <StatusPill tone={TIER_TONE[s.tier]}>{s.tier.replace('_', ' ')}</StatusPill>
                </td>
                <td className="py-2.5 text-end font-mono text-ivory/90">
                  {formatNumber(s.points, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {res.data && res.data.total > 30 ? (
          <p className="mt-3 text-xs text-muted">Showing 30 of {formatNumber(res.data.total, locale)}</p>
        ) : null}
      </Card>
    </div>
  );
}
