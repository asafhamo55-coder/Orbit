'use client';

import { Languages } from 'lucide-react';
import { LOCALES, localeLabel } from '@orbit/i18n';
import { useUiStore } from '@/lib/ui-store';

/** Instant EN↔HE switch that flips language + direction live (§6). */
export function LanguageSwitch() {
  const locale = useUiStore((s) => s.locale);
  const setLocale = useUiStore((s) => s.setLocale);

  return (
    <div className="flex items-center gap-1 rounded-md border border-muted/30 p-0.5">
      <Languages className="ms-1.5 size-4 text-muted" />
      {LOCALES.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={
            l === locale
              ? 'rounded-sm bg-magenta/20 px-2 py-1 text-xs font-medium text-ivory'
              : 'rounded-sm px-2 py-1 text-xs text-muted hover:text-ivory'
          }
        >
          {localeLabel(l)}
        </button>
      ))}
    </div>
  );
}
