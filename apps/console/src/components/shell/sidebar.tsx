'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { NAV } from './nav';
import { OrbitMark } from './orbit-mark';
import { cn } from '@/lib/cn';

export function Sidebar({ tenantSlug }: { tenantSlug: string }) {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-e border-muted/20 bg-panel/40 p-4 md:flex">
      <Link href={`/t/${tenantSlug}/dashboard`} className="mb-6 flex items-center gap-2.5 px-2">
        <OrbitMark />
        <span className="font-display text-lg font-bold tracking-tight">
          {t('common.appName')}
        </span>
      </Link>
      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const href = `/t/${tenantSlug}/${item.href}`;
          const active = pathname === href;
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-magenta/15 font-medium text-ivory'
                  : 'text-muted hover:bg-panel hover:text-ivory',
              )}
            >
              <Icon className="size-4" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
