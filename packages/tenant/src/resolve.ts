import { SAMPLE_TENANTS } from './tenants';
import type { TenantConfig } from './config';

/** Resolve the active tenant by slug (path-based `/t/[slug]` for the demo). */
export function resolveTenantBySlug(
  slug: string | undefined | null,
  tenants: TenantConfig[] = SAMPLE_TENANTS,
): TenantConfig | undefined {
  if (!slug) return undefined;
  return tenants.find((t) => t.slug === slug.toLowerCase());
}

/** The default tenant used when no slug is present (first sample). */
export function defaultTenant(tenants: TenantConfig[] = SAMPLE_TENANTS): TenantConfig {
  const first = tenants[0];
  if (!first) throw new Error('No tenants configured');
  return first;
}
