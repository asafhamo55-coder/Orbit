import { cn } from '@/lib/cn';

type Variant = 'primary' | 'ghost' | 'outline';

const VARIANTS: Record<Variant, string> = {
  primary: 'orbit-gradient-bg text-void font-semibold hover:opacity-90',
  ghost: 'text-ivory/80 hover:bg-panel hover:text-ivory',
  outline: 'border border-muted/30 text-ivory/90 hover:border-magenta/60',
};

export function Button({
  variant = 'primary',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm transition-[opacity,background-color,border-color] disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
