import type {
  Campaign,
  ExclusiveContent,
  Invoice,
  Perk,
  Plan,
  Subscriber,
  Subscription,
  Ticket,
  TravelPass,
} from '@orbit/domain';

/** The full deterministic seed dataset for a single tenant. */
export interface TenantDataset {
  tenantId: string;
  plans: Plan[];
  subscribers: Subscriber[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  perks: Perk[];
  campaigns: Campaign[];
  exclusiveContent: ExclusiveContent[];
  tickets: Ticket[];
  travelPasses: TravelPass[];
}

export interface SeedOptions {
  /** Number of subscribers to synthesize (paginated by services). */
  subscriberCount?: number;
}
