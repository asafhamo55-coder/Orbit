import { cn } from '@/lib/cn';

type Tone = 'ok' | 'warn' | 'bad' | 'neutral';

const TONES: Record<Tone, string> = {
  ok: 'bg-cyan/15 text-cyan',
  warn: 'bg-gold/15 text-gold',
  bad: 'bg-magenta/15 text-magenta',
  neutral: 'bg-muted/15 text-muted',
};

export function StatusPill({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide',
        TONES[tone],
      )}
    >
      <span className="size-1.5 rounded-pill bg-current" />
      {children}
    </span>
  );
}
