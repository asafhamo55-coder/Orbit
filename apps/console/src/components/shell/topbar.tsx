'use client';

import { useTranslations } from 'next-intl';
import { Sparkles } from 'lucide-react';
import { useUiStore } from '@/lib/ui-store';
import { TenantSwitcher } from './tenant-switcher';
import { LanguageSwitch } from './language-switch';
import { Button } from '@/components/ui/button';

export function Topbar() {
  const t = useTranslations();
  const toggle = useUiStore((s) => s.toggleCopilot);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-muted/20 bg-void/80 px-4 py-3 backdrop-blur-xl">
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
        {t('common.poweredBy')}
      </span>
      <div className="flex items-center gap-2.5">
        <TenantSwitcher />
        <LanguageSwitch />
        <Button variant="outline" onClick={() => toggle()} className="gap-2">
          <Sparkles className="size-4 text-magenta" />
          {t('console.copilot')}
        </Button>
      </div>
    </header>
  );
}
