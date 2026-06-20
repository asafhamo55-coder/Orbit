import { Card, CardLabel } from './card';

export function KpiCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card className="flex flex-col gap-2">
      <CardLabel>{label}</CardLabel>
      <span className="font-display text-3xl font-bold text-ivory">{value}</span>
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </Card>
  );
}
