'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Wand2, Ticket, Music, Radio, Gift } from 'lucide-react';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { useUiStore } from '@/lib/ui-store';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardLabel } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

const PERK_ICON = {
  ticket_presale: Ticket,
  ticket_discount: Ticket,
  member_show: Music,
  drop: Gift,
  exclusive_content: Music,
  voice_drop: Radio,
  geo_unlock: Radio,
  charity_roundup: Gift,
} as const;

export default function EngagementPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const toggle = useUiStore((s) => s.toggleCopilot);
  const setAgent = useUiStore((s) => s.setCopilotAgent);

  const perks = useQuery({ queryKey: ['perks', tenant.id], queryFn: () => services.perks.list(tenant.id) });
  const campaigns = useQuery({
    queryKey: ['campaigns', tenant.id],
    queryFn: () => services.perks.campaigns(tenant.id),
  });

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title={t('console.nav.engagement')} subtitle="Perks, campaigns & drops" />
        <Button className="gap-2" onClick={() => { setAgent('campaign'); toggle(true); }}>
          <Wand2 className="size-4" /> Build campaign
        </Button>
      </div>

      <h2 className="mb-3 font-display text-lg font-semibold">Campaigns</h2>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {campaigns.data?.map((c) => (
          <Card key={c.id} className="flex items-center justify-between">
            <div>
              <span className="font-display font-bold">{c.name}</span>
              <p className="text-xs text-muted">{c.perks.length} perks · {c.audience}</p>
            </div>
            <StatusPill tone={c.status === 'live' ? 'ok' : 'warn'}>{c.status}</StatusPill>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-display text-lg font-semibold">Perks</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {perks.data?.map((p) => {
          const Icon = PERK_ICON[p.type];
          return (
            <Card key={p.id} className="flex flex-col gap-2">
              <Icon className="size-5 text-magenta" />
              <CardLabel>{p.type.replace('_', ' ')}</CardLabel>
              <span className="font-display font-semibold leading-tight">{p.title}</span>
              <StatusPill tone="neutral">{p.tierRequired.replace('_', ' ')}</StatusPill>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
