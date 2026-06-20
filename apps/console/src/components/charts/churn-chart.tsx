'use client';

import { useQuery } from '@tanstack/react-query';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { services } from '@/lib/services';

export function ChurnChart({ tenantId }: { tenantId: string }) {
  const { data } = useQuery({
    queryKey: ['churn-series', tenantId],
    queryFn: () => services.analytics.churnSeries(tenantId),
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data ?? []} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <XAxis dataKey="period" stroke="var(--orbit-color-muted)" fontSize={11} tickLine={false} />
        <YAxis stroke="var(--orbit-color-muted)" fontSize={11} tickLine={false} width={48} />
        <Tooltip
          contentStyle={{
            background: 'var(--orbit-color-panel)',
            border: '1px solid var(--orbit-color-muted)',
            borderRadius: 10,
          }}
        />
        <Line type="monotone" dataKey="churn" stroke="var(--orbit-color-cyan)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
