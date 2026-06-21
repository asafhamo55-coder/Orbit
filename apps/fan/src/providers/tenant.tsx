import { createContext, useContext, useMemo, useState } from 'react';
import { View } from 'react-native';
import { vars } from 'nativewind';
import { mergeBrand, tokensToCssVars } from '@orbit/tokens';
import { SAMPLE_TENANTS, defaultTenant, type TenantConfig } from '@orbit/tenant';

interface TenantContextValue {
  tenant: TenantConfig;
  setTenant: (id: string) => void;
  tenants: TenantConfig[];
}

const TenantContext = createContext<TenantContextValue | null>(null);

/**
 * Resolves the active tenant (in-app picker for demo convenience) and injects
 * brand tokens via NativeWind `vars()`, re-skinning the whole app instantly —
 * the native mirror of the web ThemeProvider (§5, §12).
 */
export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [tenant, setTenantState] = useState<TenantConfig>(defaultTenant());

  const themeVars = useMemo(() => {
    const css = tokensToCssVars(mergeBrand(tenant.brand));
    return vars(css);
  }, [tenant]);

  const value: TenantContextValue = {
    tenant,
    tenants: SAMPLE_TENANTS,
    setTenant: (id) => {
      const next = SAMPLE_TENANTS.find((t) => t.id === id);
      if (next) setTenantState(next);
    },
  };

  return (
    <TenantContext.Provider value={value}>
      <View style={themeVars} className="flex-1 bg-void">
        {children}
      </View>
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used within a TenantProvider');
  return ctx;
}
