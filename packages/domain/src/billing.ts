import { z } from 'zod';
import { CurrencySchema } from './common';

/** Views only — no real payments are ever processed (§2). */
export const InvoiceSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  subscriberId: z.string(),
  amount: z.number().nonnegative(),
  currency: CurrencySchema,
  period: z.string(), // e.g. '2026-06'
  status: z.enum(['paid', 'due', 'overdue']),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

export const RevenueSnapshotSchema = z.object({
  mrr: z.number().nonnegative(),
  arpu: z.number().nonnegative(),
  activeSubs: z.number().int().nonnegative(),
  churnRate: z.number().min(0).max(1),
  settlementToHost: z.number().nonnegative(),
});
export type RevenueSnapshot = z.infer<typeof RevenueSnapshotSchema>;
