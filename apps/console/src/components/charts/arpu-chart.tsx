'use client';

import { useQuery } from '@tanstack/react-query';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { services } from '@/lib/services';

export function ArpuChart({ tenantId }: { tenantId: string }) {
  const { data } = useQuery({
    queryKey: ['arpu-series', tenantId],
    queryFn: () => services.analytics.arpuSeries(tenantId),
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data ?? []} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="arpuFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--orbit-color-magenta)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--orbit-color-magenta)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="period" stroke="var(--orbit-color-muted)" fontSize={11} tickLine={false} />
        <YAxis stroke="var(--orbit-color-muted)" fontSize={11} tickLine={false} width={48} />
        <Tooltip
          contentStyle={{
            background: 'var(--orbit-color-panel)',
            border: '1px solid var(--orbit-color-muted)',
            borderRadius: 10,
            color: 'var(--orbit-color-ivory)',
          }}
        />
        <Area
          type="monotone"
          dataKey="arpu"
          stroke="var(--orbit-color-magenta)"
          strokeWidth={2}
          fill="url(#arpuFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
