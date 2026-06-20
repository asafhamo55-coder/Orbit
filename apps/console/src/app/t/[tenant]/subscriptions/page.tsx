'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { UploadCloud } from 'lucide-react';
import type { BulkJob } from '@orbit/services';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

const PAGE = 20;

export default function SubscriptionsPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const [offset, setOffset] = useState(0);
  const [job, setJob] = useState<BulkJob | null>(null);

  const page = useQuery({
    queryKey: ['subscriptions', tenant.id, offset],
    queryFn: () => services.subscriptions.list(tenant.id, { offset, limit: PAGE }),
  });

  async function bulkImport() {
    const started = await services.subscriptions.bulkImport(tenant.id, 5000);
    setJob(started);
    const poll = setInterval(async () => {
      const status = await services.subscriptions.bulkStatus(started.id);
      if (status) setJob(status);
      if (status?.status === 'done') clearInterval(poll);
    }, 300);
  }

  const total = page.data?.total ?? 0;

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.nav.subscriptions')} subtitle="eSIM-only · seamless port-in" />
        <Button onClick={bulkImport} className="gap-2" disabled={job?.status === 'running'}>
          <UploadCloud className="size-4" /> Bulk onboard 5,000
        </Button>
      </div>

      {job ? (
        <Card className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm">Provisioning agent · {job.processed}/{job.total}</span>
            <StatusPill tone={job.status === 'done' ? 'ok' : 'warn'}>{job.status}</StatusPill>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-pill bg-void">
            <div
              className="h-full rounded-pill transition-[width] duration-300"
              style={{ width: `${(job.processed / job.total) * 100}%`, background: 'var(--orbit-gradient-signal)' }}
            />
          </div>
        </Card>
      ) : null}

      <Card>
        <table className="w-full text-start text-sm">
          <thead className="text-muted">
            <tr className="border-b border-muted/20">
              <Th>Subscription</Th>
              <Th>Plan</Th>
              <Th>Status</Th>
              <Th>eSIM</Th>
            </tr>
          </thead>
          <tbody>
            {page.data?.rows.map((s) => (
              <tr key={s.id} className="border-b border-muted/10">
                <Td mono>{s.id}</Td>
                <Td mono>{s.planId.replace(`${tenant.id}_plan_`, '')}</Td>
                <td className="py-2.5">
                  <StatusPill tone={s.status === 'active' ? 'ok' : s.status === 'suspended' ? 'bad' : 'warn'}>
                    {s.status}
                  </StatusPill>
                </td>
                <Td mono>{s.sim.activation}</Td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>
            {offset + 1}–{Math.min(offset + PAGE, total)} / {total}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOffset(Math.max(0, offset - PAGE))} disabled={offset === 0}>
              ‹
            </Button>
            <Button variant="outline" onClick={() => setOffset(offset + PAGE)} disabled={offset + PAGE >= total}>
              ›
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="py-2 text-start font-mono text-[11px] font-normal uppercase tracking-wide">{children}</th>;
}
function Td({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return <td className={`py-2.5 ${mono ? 'font-mono text-xs' : ''} text-ivory/90`}>{children}</td>;
}
