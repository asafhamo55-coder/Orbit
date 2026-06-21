'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Send } from 'lucide-react';
import type { NotificationKind } from '@orbit/domain';
import { services } from '@/lib/services';
import { useTenant } from '@/providers/tenant-provider';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';

const KINDS: NotificationKind[] = ['announcement', 'usage_alert', 'billing_reminder', 'perk_drop'];

export default function NotificationsPage() {
  const t = useTranslations();
  const tenant = useTenant();
  const qc = useQueryClient();
  const [kind, setKind] = useState<NotificationKind>('announcement');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const sent = useQuery({
    queryKey: ['notifications', tenant.id],
    queryFn: () => services.notifications.list(tenant.id),
  });

  const broadcast = useMutation({
    mutationFn: () => services.notifications.broadcast(tenant.id, { kind, title, body }),
    onSuccess: () => {
      setTitle('');
      setBody('');
      qc.invalidateQueries({ queryKey: ['notifications', tenant.id] });
    },
  });

  return (
    <div>
      <PageHeader title={t('console.nav.notifications')} subtitle="Broadcast push to your subscribers (mock FCM)" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <CardTitle>Compose broadcast</CardTitle>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={
                  k === kind
                    ? 'rounded-md bg-magenta/20 px-3 py-1.5 text-xs text-ivory'
                    : 'rounded-md border border-muted/30 px-3 py-1.5 text-xs text-muted hover:text-ivory'
                }
              >
                {k.replace('_', ' ')}
              </button>
            ))}
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="rounded-md border border-muted/30 bg-void px-3 py-2 text-sm text-ivory placeholder:text-muted/60"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Message body"
            className="resize-none rounded-md border border-muted/30 bg-void px-3 py-2 text-sm text-ivory placeholder:text-muted/60"
          />
          <Button onClick={() => broadcast.mutate()} disabled={!title || !body || broadcast.isPending} className="gap-2">
            <Send className="size-4" /> Broadcast
          </Button>
        </Card>

        <Card className="flex flex-col gap-3">
          <CardTitle>Recent</CardTitle>
          {sent.data?.length === 0 ? <p className="text-sm text-muted">{t('common.empty')}</p> : null}
          {sent.data?.map((n) => (
            <div key={n.id} className="rounded-md border border-muted/15 p-3">
              <div className="mb-1 flex items-center justify-between">
                <StatusPill tone="neutral">{n.kind.replace('_', ' ')}</StatusPill>
                <span className="font-mono text-[11px] text-muted">
                  {new Date(n.ts).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm font-medium text-ivory">{n.title}</p>
              <p className="text-xs text-muted">{n.body}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
