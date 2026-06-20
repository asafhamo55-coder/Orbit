import { z } from 'zod';
import { CurrencySchema, LocaleSchema, NetworkConfigSchema } from '@orbit/domain';
import type { BrandTokens } from '@orbit/tokens';

/**
 * Which modules/perks are enabled for a tenant. Adding a tenant is a config
 * record — never a code change (§5). Components must read flags, never branch
 * on tenant id.
 */
export const FeatureFlagsSchema = z.object({
  perks: z.boolean(),
  exclusiveContent: z.boolean(),
  tickets: z.boolean(),
  community: z.boolean(),
  travel: z.boolean(),
  family: z.boolean(),
  money: z.boolean(),
  feedAndLive: z.boolean(),
  financialLiteracy: z.boolean(),
});
export type FeatureFlags = z.infer<typeof FeatureFlagsSchema>;

/**
 * Brand tokens flow into CSS variables (web) and a theme object (native).
 * Kept as a passthrough so {@link BrandTokens} from @orbit/tokens stays the
 * single source of truth for the shape.
 */
const BrandTokensSchema: z.ZodType<BrandTokens> = z.custom<BrandTokens>(
  (v) => typeof v === 'object' && v !== null,
);

/** A tenant = one celebrity MVNO = a config record + seed data (§5). */
export const TenantConfigSchema = z.object({
  id: z.string(),
  slug: z.string(),
  displayName: z.string(),
  country: z.string(), // ISO-3166: 'US', 'IL'
  defaultLocale: LocaleSchema,
  supportedLocales: z.array(LocaleSchema).min(1),
  currency: CurrencySchema,
  brand: BrandTokensSchema,
  features: FeatureFlagsSchema,
  artist: z.object({
    name: z.string(),
    tagline: z.string(),
    vibe: z.string(),
  }),
  network: NetworkConfigSchema,
  planCatalogId: z.string(),
});
export type TenantConfig = z.infer<typeof TenantConfigSchema>;

export const ALL_FEATURES_ON: FeatureFlags = {
  perks: true,
  exclusiveContent: true,
  tickets: true,
  community: true,
  travel: true,
  family: true,
  money: true,
  feedAndLive: true,
  financialLiteracy: true,
};
