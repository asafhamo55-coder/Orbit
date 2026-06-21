import { z } from 'zod';
import { CurrencySchema } from './common';

/**
 * Commerce primitives shaped after the Day-1 payment vendor (Stripe). Mock now,
 * real adapter later behind CheckoutService. Fixed-price is preserved: a session
 * amount is always exactly a plan's flat monthly price — no metered/overage path.
 */
export const PaymentMethodSchema = z.object({
  id: z.string(),
  brand: z.enum(['visa', 'mastercard', 'amex', 'applepay', 'googlepay']),
  last4: z.string().length(4),
  expMonth: z.number().int().min(1).max(12),
  expYear: z.number().int(),
});
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const CheckoutSessionSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  planId: z.string(),
  subscriberId: z.string().optional(),
  amount: z.number().nonnegative(), // == plan.priceMonthly, flat
  currency: CurrencySchema,
  status: z.enum(['created', 'requires_payment', 'paid', 'failed']),
  createdAt: z.string(),
});
export type CheckoutSession = z.infer<typeof CheckoutSessionSchema>;

/** An order flows signup → paid → provisioning → active (BSS order mgmt, p.7). */
export const OrderSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  subscriberId: z.string(),
  planId: z.string(),
  amount: z.number().nonnegative(),
  currency: CurrencySchema,
  status: z.enum(['pending', 'paid', 'provisioning', 'active', 'failed']),
  createdAt: z.string(),
});
export type Order = z.infer<typeof OrderSchema>;
