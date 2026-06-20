import { z } from 'zod';
import { FanTierSchema } from './subscription';

export const PerkTypeSchema = z.enum([
  'ticket_presale',
  'ticket_discount',
  'member_show',
  'drop',
  'exclusive_content',
  'voice_drop',
  'geo_unlock',
  'charity_roundup',
]);
export type PerkType = z.infer<typeof PerkTypeSchema>;

export const PerkSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  type: PerkTypeSchema,
  title: z.string(),
  description: z.string(),
  tierRequired: FanTierSchema,
  window: z.object({ start: z.string(), end: z.string() }).optional(),
  inventory: z.number().int().nonnegative().optional(),
});
export type Perk = z.infer<typeof PerkSchema>;

export const CampaignSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string(),
  perks: z.array(z.string()),
  audience: z.string(),
  schedule: z.object({ start: z.string(), end: z.string() }),
  status: z.enum(['draft', 'scheduled', 'live', 'ended']),
});
export type Campaign = z.infer<typeof CampaignSchema>;

export const ExclusiveContentSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  kind: z.enum(['unreleased_track', 'bts_video', 'early_listen']),
  title: z.string(),
  canFeedback: z.boolean(),
});
export type ExclusiveContent = z.infer<typeof ExclusiveContentSchema>;

export const FanFeedbackSchema = z.object({
  id: z.string(),
  contentId: z.string(),
  subscriberId: z.string(),
  rating: z.number().int().min(1).max(5),
  note: z.string(),
});
export type FanFeedback = z.infer<typeof FanFeedbackSchema>;

export const TicketSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  eventName: z.string(),
  venue: z.string(),
  date: z.string(),
  price: z.number().nonnegative(),
  memberPrice: z.number().nonnegative(),
  allocation: z.number().int().nonnegative(),
});
export type Ticket = z.infer<typeof TicketSchema>;
