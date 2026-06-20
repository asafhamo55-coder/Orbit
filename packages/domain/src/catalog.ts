import { z } from 'zod';
import { AllowanceSchema, CurrencySchema } from './common';

export const ServiceTypeSchema = z.enum([
  'voice',
  'data',
  'sms',
  'roaming',
  '5g',
  'zero_rated',
  'perk',
]);
export type ServiceType = z.infer<typeof ServiceTypeSchema>;

export const PlanAudienceSchema = z.enum(['standard', 'fan', 'vip', 'family']);
export type PlanAudience = z.infer<typeof PlanAudienceSchema>;

/**
 * A plan. FIXED PRICE BY DESIGN: `priceMonthly` is the single, flat,
 * all-inclusive charge. There are intentionally NO overage/metered/variable
 * fields — the schema makes variable billing impossible to express (§2, §8).
 */
export const PlanSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string(),
  priceMonthly: z.number().nonnegative(),
  currency: CurrencySchema,
  allowances: z.object({
    voiceMin: AllowanceSchema,
    sms: AllowanceSchema,
    dataGb: AllowanceSchema,
  }),
  features: z.array(ServiceTypeSchema),
  /** Traffic that doesn't count against data, e.g. ["artist-streaming"]. */
  zeroRated: z.array(z.string()).optional(),
  perkBundleId: z.string().optional(),
  audience: PlanAudienceSchema, // 'family' = multi-line, parent-owned
});
export type Plan = z.infer<typeof PlanSchema>;
