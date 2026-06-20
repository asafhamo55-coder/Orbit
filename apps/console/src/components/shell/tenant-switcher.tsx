'use client';

import { useRouter, usePathname } from 'next/navigation';
import { SAMPLE_TENANTS } from '@orbit/tenant';
import { useTenant } from '@/providers/tenant-provider';

/** Switch tenant by swapping the slug in the path — re-skins instantly (§5). */
export function TenantSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const current = useTenant();

  function onChange(slug: string) {
    // /t/<old>/<rest...> → /t/<new>/<rest...>
    const rest = pathname.split('/').slice(3).join('/') || 'dashboard';
    router.push(`/t/${slug}/${rest}`);
  }

  return (
    <select
      value={current.slug}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-muted/30 bg-void px-3 py-1.5 text-sm text-ivory"
      aria-label="tenant"
    >
      {SAMPLE_TENANTS.map((tn) => (
        <option key={tn.id} value={tn.slug}>
          {tn.displayName}
        </option>
      ))}
    </select>
  );
}
