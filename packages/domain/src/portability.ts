import { z } from 'zod';

/**
 * Seamless port-in — bring your number from another carrier (§8).
 * First-class, frictionless; the mock completes quickly. `keepDevice` is
 * always true (eSIM, keep your phone).
 */
export const PortRequestSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  subscriberId: z.string().optional(),
  msisdn: z.string(),
  currentCarrier: z.string(),
  status: z.enum(['eligibility', 'submitted', 'in_progress', 'completed', 'rejected']),
  keepDevice: z.literal(true),
  startedAt: z.string(),
  completedAt: z.string().optional(),
});
export type PortRequest = z.infer<typeof PortRequestSchema>;

export const PortEligibilitySchema = z.object({
  eligible: z.boolean(),
  currentCarrier: z.string(),
});
export type PortEligibility = z.infer<typeof PortEligibilitySchema>;
