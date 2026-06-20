import { z } from 'zod';

/** Supported locales platform-wide. Architected so a third locale is just another value. */
export const LocaleSchema = z.enum(['en', 'he']);
export type Locale = z.infer<typeof LocaleSchema>;

/** ISO-4217-ish currency codes used by sample tenants. */
export const CurrencySchema = z.enum(['USD', 'ILS', 'EUR', 'GBP']);
export type Currency = z.infer<typeof CurrencySchema>;

/** An allowance is either a finite quantity or explicitly unlimited. */
export const AllowanceSchema = z.union([z.number().nonnegative(), z.literal('unlimited')]);
export type Allowance = z.infer<typeof AllowanceSchema>;

export const IsoDateSchema = z.string().datetime({ offset: true });
