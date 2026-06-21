import type {
  ActivationQr,
  ActiveTravelPass,
  Campaign,
  CheckoutSession,
  ExclusiveContent,
  Invoice,
  MockHealth,
  NetworkConfig,
  Notification,
  NotificationKind,
  Order,
  OtpChallenge,
  OtpChannel,
  Perk,
  Plan,
  PortEligibility,
  PortRequest,
  RevenueSnapshot,
  Subscriber,
  Subscription,
  Ticket,
  TravelPass,
  UsageSnapshot,
} from '@orbit/domain';
import type { TenantConfig } from '@orbit/tenant';

/** A page of results — mocks return realistic, paginated volumes (§7). */
export interface Page<T> {
  rows: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface ListQuery {
  q?: string;
  offset?: number;
  limit?: number;
}

export interface BulkJob {
  id: string;
  tenantId: string;
  total: number;
  processed: number;
  status: 'queued' | 'running' | 'done' | 'failed';
}

export interface DateRange {
  from: string;
  to: string;
}

export interface Kpis {
  activeSubs: number;
  mrr: number;
  arpu: number;
  churnRate: number;
}

/* The service seam — UI talks ONLY to these. Mock today, real later (§7). */

export interface TenantService {
  list(): Promise<TenantConfig[]>;
  get(id: string): Promise<TenantConfig | undefined>;
  create(input: Partial<TenantConfig> & { displayName: string }): Promise<TenantConfig>;
}

export interface CatalogService {
  plans(tenantId: string): Promise<Plan[]>;
  upsertPlan(tenantId: string, plan: Plan): Promise<Plan>;
  travelPasses(tenantId: string): Promise<TravelPass[]>;
}

export interface SubscriptionService {
  list(tenantId: string, q?: ListQuery): Promise<Page<Subscription>>;
  add(tenantId: string, input: Omit<Subscription, 'id'>): Promise<Subscription>;
  bulkImport(tenantId: string, count: number): Promise<BulkJob>;
  bulkStatus(jobId: string): Promise<BulkJob | undefined>;
}

export interface PortabilityService {
  checkEligibility(msisdn: string): Promise<PortEligibility>;
  startPort(input: Omit<PortRequest, 'id' | 'status' | 'startedAt'>): Promise<PortRequest>;
  status(id: string): Promise<PortRequest | undefined>;
}

export interface SubscriberService {
  get(tenantId: string, id: string): Promise<Subscriber | undefined>;
  search(tenantId: string, q?: ListQuery): Promise<Page<Subscriber>>;
  usage(tenantId: string, id: string): Promise<UsageSnapshot | undefined>;
  /** Daily usage history for the in-app usage graphs (Day-1 MVP). */
  usageHistory(tenantId: string, id: string, days?: number): Promise<UsagePoint[]>;
}

export interface BillingService {
  invoices(tenantId: string, q?: ListQuery): Promise<Page<Invoice>>;
  revenue(tenantId: string): Promise<RevenueSnapshot>;
}

export interface NetworkService {
  config(tenantId: string): Promise<NetworkConfig>;
  updateConfig(tenantId: string, patch: Partial<NetworkConfig>): Promise<NetworkConfig>;
  testConnection(tenantId: string): Promise<MockHealth>;
}

export interface PerksService {
  list(tenantId: string): Promise<Perk[]>;
  campaigns(tenantId: string): Promise<Campaign[]>;
  exclusiveContent(tenantId: string): Promise<ExclusiveContent[]>;
  tickets(tenantId: string): Promise<Ticket[]>;
  createCampaign(tenantId: string, input: Omit<Campaign, 'id' | 'tenantId'>): Promise<Campaign>;
}

export interface TravelService {
  passes(tenantId: string): Promise<TravelPass[]>;
  activate(
    tenantId: string,
    passId: string,
    subscriberId: string,
    country: string,
  ): Promise<ActiveTravelPass>;
}

export interface AnalyticsService {
  kpis(tenantId: string, range?: DateRange): Promise<Kpis>;
  arpuSeries(tenantId: string): Promise<Array<{ period: string; arpu: number }>>;
  churnSeries(tenantId: string): Promise<Array<{ period: string; churn: number }>>;
}

/** A usage data point for the subscriber usage graphs (Day-1 MVP). */
export interface UsagePoint {
  day: string;
  dataGb: number;
  voiceMin: number;
  sms: number;
}

/** Account creation + verification — modeled on Twilio OTP (Day-1). Mock. */
export interface AuthService {
  startSignup(input: { channel: OtpChannel; destination: string; name?: string }): Promise<OtpChallenge>;
  verifyOtp(challengeId: string, code: string): Promise<{ ok: boolean; token?: string }>;
}

/** Checkout — modeled on Stripe (Day-1). Fixed-price only: amount == plan price. */
export interface CheckoutService {
  createSession(tenantId: string, planId: string, subscriberId?: string): Promise<CheckoutSession>;
  confirm(sessionId: string, paymentRef: string): Promise<Order>;
}

/** eSIM provisioning — modeled on Workz/Thales SM-DP+ (Day-1). Mock QR. */
export interface ActivationService {
  issueEsim(tenantId: string): Promise<ActivationQr>;
}

/** Push/inbox notifications — modeled on FCM (Day-1). Mock delivery. */
export interface NotificationService {
  broadcast(
    tenantId: string,
    input: { kind: NotificationKind; title: string; body: string },
  ): Promise<Notification>;
  list(tenantId: string, subscriberId?: string): Promise<Notification[]>;
  markRead(tenantId: string, id: string): Promise<void>;
}

/** The full set of services the apps consume. */
export interface OrbitServices {
  tenants: TenantService;
  catalog: CatalogService;
  subscriptions: SubscriptionService;
  portability: PortabilityService;
  subscribers: SubscriberService;
  billing: BillingService;
  network: NetworkService;
  perks: PerksService;
  travel: TravelService;
  analytics: AnalyticsService;
  auth: AuthService;
  checkout: CheckoutService;
  activation: ActivationService;
  notifications: NotificationService;
}
