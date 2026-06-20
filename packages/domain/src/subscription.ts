import { z } from 'zod';
import { LocaleSchema } from './common';

/** eSIM-only — there is no physical SIM type anywhere in the product (§1A, §8). */
export const SimRefSchema = z.object({
  type: z.literal('esim'),
  iccid: z.string(),
  eid: z.string(),
  activation: z.enum(['pending', 'activated']),
});
export type SimRef = z.infer<typeof SimRefSchema>;

export const SubscriptionSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  planId: z.string(),
  subscriberId: z.string(),
  status: z.enum(['active', 'suspended', 'pending', 'porting']),
  sim: SimRefSchema,
  startedAt: z.string(),
  lineType: z.enum(['primary', 'child']).optional(),
  parentOwnerId: z.string().optional(),
  spendCap: z.number().nonnegative().optional(),
  portIn: z
    .object({ msisdn: z.string(), status: z.enum(['pending', 'done']) })
    .optional(),
});
export type Subscription = z.infer<typeof SubscriptionSchema>;

export const FanTierSchema = z.enum(['listener', 'regular', 'superfan', 'inner_circle']);
export type FanTier = z.infer<typeof FanTierSchema>;

export const UsageSnapshotSchema = z.object({
  dataGbUsed: z.number().nonnegative(),
  voiceMinUsed: z.number().nonnegative(),
  smsUsed: z.number().nonnegative(),
  period: z.string(), // e.g. '2026-06'
});
export type UsageSnapshot = z.infer<typeof UsageSnapshotSchema>;

export const SubscriberSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string(),
  msisdn: z.string(),
  tier: FanTierSchema,
  points: z.number().nonnegative(),
  locale: LocaleSchema,
  usage: UsageSnapshotSchema,
});
export type Subscriber = z.infer<typeof SubscriberSchema>;

export const BulkJobSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  total: z.number().int().nonnegative(),
  processed: z.number().int().nonnegative(),
  status: z.enum(['queued', 'running', 'done', 'failed']),
});
export type BulkJob = z.infer<typeof BulkJobSchema>;
