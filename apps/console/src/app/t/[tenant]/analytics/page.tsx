'use client';

import { useTranslations } from 'next-intl';
import { Wand2 } from 'lucide-react';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArpuChart } from '@/components/charts/arpu-chart';
import { ChurnChart } from '@/components/charts/churn-chart';

export default function AnalyticsPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.nav.analytics')} subtitle="Ask your data → charts" />
        <Button className="gap-2" onClick={() => { setAgent('analytics'); toggle(true); }}>
          <Wand2 className="size-4" /> Ask analytics
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>ARPU · 6 months</CardTitle>
          <div className="mt-4 h-64">
            <ArpuChart tenantId={tenant.id} />
          </div>
        </Card>
        <Card>
          <CardTitle>Churn · 6 months</CardTitle>
          <div className="mt-4 h-64">
            <ChurnChart tenantId={tenant.id} />
          </div>
        </Card>
      </div>
    </div>
  );
}
