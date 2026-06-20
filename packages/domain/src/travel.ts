import { z } from 'zod';
import { AllowanceSchema, CurrencySchema } from './common';

/** Fixed-price international travel pass — full capabilities abroad (§8). */
export const TravelPassSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string(),
  scope: z.object({
    type: z.enum(['country', 'region', 'global']),
    codes: z.array(z.string()), // e.g. region 'EU' → country codes
  }),
  duration: z.enum(['day', 'week', 'month']),
  dataGb: AllowanceSchema,
  price: z.number().nonnegative(), // fixed — no surprise roaming charges
  currency: CurrencySchema,
  includes: z.array(z.enum(['data', 'voice', 'sms'])),
});
export type TravelPass = z.infer<typeof TravelPassSchema>;

export const ActiveTravelPassSchema = z.object({
  passId: z.string(),
  subscriberId: z.string(),
  activatedAt: z.string(),
  expiresAt: z.string(),
  country: z.string(),
});
export type ActiveTravelPass = z.infer<typeof ActiveTravelPassSchema>;
