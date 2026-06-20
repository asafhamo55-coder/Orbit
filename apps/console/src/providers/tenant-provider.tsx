'use client';

import { createContext, useContext, useMemo } from 'react';
import { mergeBrand, tokensToCssVars } from '@orbit/tokens';
import { resolveTenantBySlug, defaultTenant, type TenantConfig } from '@orbit/tenant';

interface TenantContextValue {
  tenant: TenantConfig;
}

const TenantContext = createContext<TenantContextValue | null>(null);

/**
 * Resolves the active tenant from the route slug and injects its brand tokens
 * as CSS variables, re-skinning the whole console with zero rebuild (§5).
 */
export function TenantProvider({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const tenant = resolveTenantBySlug(slug) ?? defaultTenant();
  const cssVars = useMemo(
    () => tokensToCssVars(mergeBrand(tenant.brand)) as React.CSSProperties,
    [tenant],
  );

  return (
    <TenantContext.Provider value={{ tenant }}>
      <div style={cssVars} className="min-h-screen">
        {children}
      </div>
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantConfig {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used within a TenantProvider');
  return ctx.tenant;
}
