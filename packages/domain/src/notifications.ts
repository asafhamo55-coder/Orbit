import { z } from 'zod';

/** Push/inbox notification — modeled on FCM (Day-1). Mock delivery. */
export const NotificationKindSchema = z.enum([
  'usage_alert',
  'billing_reminder',
  'announcement',
  'perk_drop',
  'port_update',
  'activation',
]);
export type NotificationKind = z.infer<typeof NotificationKindSchema>;

export const NotificationSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  /** Undefined => broadcast to the whole tenant audience. */
  subscriberId: z.string().optional(),
  kind: NotificationKindSchema,
  title: z.string(),
  body: z.string(),
  ts: z.number(),
  read: z.boolean(),
});
export type Notification = z.infer<typeof NotificationSchema>;
