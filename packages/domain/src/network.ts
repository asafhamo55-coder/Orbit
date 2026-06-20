import { z } from 'zod';

/** Radio access technology offered by the MVNO. */
export const RatSchema = z.enum(['4G', '5G']);
export type Rat = z.infer<typeof RatSchema>;

const RangeSchema = z.object({ start: z.string(), end: z.string() });

/**
 * What an operator configures during initial (mocked) network setup and edits
 * thereafter (§8). All values are mock — no real HSS/OCS is ever called.
 */
export const NetworkConfigSchema = z.object({
  hostMno: z.string(), // e.g. "Host-A (mock)"
  status: z.enum(['draft', 'connected', 'degraded']),
  rats: z.array(RatSchema).min(1),
  apn: z.string(),
  imsiRange: RangeSchema,
  msisdnRange: RangeSchema,
  iccidRange: RangeSchema,
  voice: z.object({
    enabled: z.boolean(),
    tech: z.enum(['VoLTE', 'host-carried']),
  }),
  sms: z.object({ enabled: z.boolean() }),
  roaming: z.object({
    enabled: z.boolean(),
    regions: z.array(z.string()),
  }),
  wholesaleRateCard: z.object({
    voicePerMin: z.number().nonnegative(),
    smsPer: z.number().nonnegative(),
    dataPerGb: z.number().nonnegative(),
  }),
});
export type NetworkConfig = z.infer<typeof NetworkConfigSchema>;

/** Result of the simulated "test connection" action in the console. */
export const MockHealthSchema = z.object({
  ok: z.boolean(),
  latencyMs: z.number(),
  checkedAt: z.string(),
  message: z.string(),
});
export type MockHealth = z.infer<typeof MockHealthSchema>;
