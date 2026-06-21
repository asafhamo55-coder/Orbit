import type {
  ActivationQr,
  CheckoutSession,
  MockHealth,
  NetworkConfig,
  Notification,
  Order,
  OtpChallenge,
  Plan,
  PortEligibility,
  PortRequest,
  RevenueSnapshot,
  Subscriber,
  Subscription,
} from '@orbit/domain';
import { ALL_FEATURES_ON, type TenantConfig } from '@orbit/tenant';
import type {
  ActivationService,
  AnalyticsService,
  AuthService,
  BillingService,
  BulkJob,
  CatalogService,
  CheckoutService,
  DateRange,
  Kpis,
  ListQuery,
  NetworkService,
  NotificationService,
  OrbitServices,
  Page,
  PerksService,
  PortabilityService,
  SubscriberService,
  SubscriptionService,
  TenantService,
  TravelService,
  UsagePoint,
} from '../interfaces';
import { MockStore, latency, paginate } from './store';

function match(haystack: string, q?: string): boolean {
  if (!q) return true;
  return haystack.toLowerCase().includes(q.toLowerCase());
}

const CARRIERS = ['Mock-Mobile', 'TeleMock', 'Host-B (mock)', 'Globatel (mock)'];

export function createMockServices(store = new MockStore()): OrbitServices {
  const bulkJobs = new Map<string, BulkJob>();

  const tenants: TenantService = {
    async list() {
      await latency();
      return store.listTenants();
    },
    async get(id) {
      await latency();
      return store.getTenant(id);
    },
    async create(input) {
      await latency(400);
      const id =
        input.id ?? input.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16);
      const base = store.listTenants()[0]!;
      const tenant: TenantConfig = {
        ...base,
        id,
        slug: input.slug ?? id,
        displayName: input.displayName,
        country: input.country ?? base.country,
        defaultLocale: input.defaultLocale ?? base.defaultLocale,
        supportedLocales: input.supportedLocales ?? base.supportedLocales,
        currency: input.currency ?? base.currency,
        brand: input.brand ?? base.brand,
        features: input.features ?? ALL_FEATURES_ON,
        artist: input.artist ?? { name: input.displayName, tagline: '', vibe: '' },
        network: input.network ?? base.network,
        planCatalogId: `cat_${id}`,
      };
      store.addTenant(tenant);
      return tenant;
    },
  };

  const catalog: CatalogService = {
    async plans(tenantId) {
      await latency();
      return store.dataset(tenantId).plans;
    },
    async upsertPlan(tenantId, plan: Plan) {
      await latency();
      const ds = store.dataset(tenantId);
      const idx = ds.plans.findIndex((p) => p.id === plan.id);
      if (idx >= 0) ds.plans[idx] = plan;
      else ds.plans.push(plan);
      return plan;
    },
    async travelPasses(tenantId) {
      await latency();
      return store.dataset(tenantId).travelPasses;
    },
  };

  const subscriptions: SubscriptionService = {
    async list(tenantId, query: ListQuery = {}): Promise<Page<Subscription>> {
      await latency();
      const rows = store.dataset(tenantId).subscriptions;
      return paginate(rows, query.offset, query.limit ?? 25);
    },
    async add(tenantId, input) {
      await latency();
      const ds = store.dataset(tenantId);
      const sub: Subscription = { ...input, id: `${tenantId}_subn_${ds.subscriptions.length}` };
      ds.subscriptions.push(sub);
      return sub;
    },
    async bulkImport(tenantId, count) {
      const job: BulkJob = {
        id: `job_${Date.now()}`,
        tenantId,
        total: count,
        processed: 0,
        status: 'running',
      };
      bulkJobs.set(job.id, job);
      // Progress the job asynchronously to exercise progress UI.
      const tick = () => {
        const j = bulkJobs.get(job.id);
        if (!j || j.status === 'done') return;
        j.processed = Math.min(j.total, j.processed + Math.ceil(j.total / 8));
        if (j.processed >= j.total) j.status = 'done';
        else setTimeout(tick, 300);
      };
      setTimeout(tick, 300);
      return job;
    },
    async bulkStatus(jobId) {
      return bulkJobs.get(jobId);
    },
  };

  const portability: PortabilityService = {
    async checkEligibility(msisdn): Promise<PortEligibility> {
      await latency();
      const idx = msisdn.length % CARRIERS.length;
      return { eligible: true, currentCarrier: CARRIERS[idx]! };
    },
    async startPort(input): Promise<PortRequest> {
      await latency(300);
      return {
        ...input,
        id: `port_${Date.now()}`,
        status: 'in_progress',
        startedAt: new Date().toISOString(),
      };
    },
    async status(id): Promise<PortRequest | undefined> {
      await latency();
      // Mock completes quickly: always report completed on poll.
      return {
        id,
        tenantId: 'nova',
        msisdn: '+15550000000',
        currentCarrier: CARRIERS[0]!,
        status: 'completed',
        keepDevice: true,
        startedAt: new Date(Date.now() - 60_000).toISOString(),
        completedAt: new Date().toISOString(),
      };
    },
  };

  const subscribers: SubscriberService = {
    async get(tenantId, id) {
      await latency();
      return store.dataset(tenantId).subscribers.find((s) => s.id === id);
    },
    async search(tenantId, query: ListQuery = {}): Promise<Page<Subscriber>> {
      await latency();
      const all = store.dataset(tenantId).subscribers;
      const filtered = query.q
        ? all.filter((s) => match(s.name, query.q) || match(s.msisdn, query.q))
        : all;
      return paginate(filtered, query.offset, query.limit ?? 25);
    },
    async usage(tenantId, id) {
      await latency();
      return store.dataset(tenantId).subscribers.find((s) => s.id === id)?.usage;
    },
    async usageHistory(tenantId, id, days = 30): Promise<UsagePoint[]> {
      await latency();
      const sub = store.dataset(tenantId).subscribers.find((s) => s.id === id);
      const dailyData = (sub?.usage.dataGbUsed ?? 12) / days;
      const dailyVoice = (sub?.usage.voiceMinUsed ?? 200) / days;
      const dailySms = (sub?.usage.smsUsed ?? 60) / days;
      // Deterministic wobble around the daily average so graphs look real.
      return Array.from({ length: days }, (_, i) => {
        const wobble = 0.6 + ((i * 37) % 80) / 100;
        const d = new Date(Date.now() - (days - 1 - i) * 86_400_000);
        return {
          day: d.toISOString().slice(0, 10),
          dataGb: Math.round(dailyData * wobble * 100) / 100,
          voiceMin: Math.round(dailyVoice * wobble),
          sms: Math.round(dailySms * wobble),
        };
      });
    },
  };

  const billing: BillingService = {
    async invoices(tenantId, query: ListQuery = {}) {
      await latency();
      const rows = store.dataset(tenantId).invoices;
      return paginate(rows, query.offset, query.limit ?? 25);
    },
    async revenue(tenantId): Promise<RevenueSnapshot> {
      await latency();
      const ds = store.dataset(tenantId);
      const active = ds.subscriptions.filter((s) => s.status === 'active');
      const planById = new Map(ds.plans.map((p) => [p.id, p]));
      const mrr = active.reduce((sum, s) => sum + (planById.get(s.planId)?.priceMonthly ?? 0), 0);
      const arpu = active.length ? mrr / active.length : 0;
      return {
        mrr,
        arpu: Math.round(arpu * 100) / 100,
        activeSubs: active.length,
        churnRate: 0.021,
        settlementToHost: Math.round(mrr * 0.35),
      };
    },
  };

  const network: NetworkService = {
    async config(tenantId): Promise<NetworkConfig> {
      await latency();
      const t = store.getTenant(tenantId);
      if (!t) throw new Error(`Unknown tenant: ${tenantId}`);
      return t.network;
    },
    async updateConfig(tenantId, patch): Promise<NetworkConfig> {
      await latency(300);
      const t = store.getTenant(tenantId);
      if (!t) throw new Error(`Unknown tenant: ${tenantId}`);
      t.network = { ...t.network, ...patch };
      return t.network;
    },
    async testConnection(): Promise<MockHealth> {
      await latency(500);
      return {
        ok: true,
        latencyMs: Math.round(20 + Math.random() * 40),
        checkedAt: new Date().toISOString(),
        message: 'Host reachable · signaling nominal (mock)',
      };
    },
  };

  const perks: PerksService = {
    async list(tenantId) {
      await latency();
      return store.dataset(tenantId).perks;
    },
    async campaigns(tenantId) {
      await latency();
      return store.dataset(tenantId).campaigns;
    },
    async exclusiveContent(tenantId) {
      await latency();
      return store.dataset(tenantId).exclusiveContent;
    },
    async tickets(tenantId) {
      await latency();
      return store.dataset(tenantId).tickets;
    },
    async createCampaign(tenantId, input) {
      await latency(300);
      const ds = store.dataset(tenantId);
      const campaign = { ...input, id: `${tenantId}_camp_${ds.campaigns.length}`, tenantId };
      ds.campaigns.push(campaign);
      return campaign;
    },
  };

  const travel: TravelService = {
    async passes(tenantId) {
      await latency();
      return store.dataset(tenantId).travelPasses;
    },
    async activate(tenantId, passId, subscriberId, country) {
      await latency(300);
      const now = Date.now();
      return {
        passId,
        subscriberId,
        country,
        activatedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + 7 * 86_400_000).toISOString(),
      };
    },
  };

  const analytics: AnalyticsService = {
    async kpis(tenantId, _range?: DateRange): Promise<Kpis> {
      const rev = await billing.revenue(tenantId);
      return {
        activeSubs: rev.activeSubs,
        mrr: rev.mrr,
        arpu: rev.arpu,
        churnRate: rev.churnRate,
      };
    },
    async arpuSeries(tenantId) {
      await latency();
      const rev = await billing.revenue(tenantId);
      const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
      return months.map((period, i) => ({
        period,
        arpu: Math.round(rev.arpu * (0.85 + i * 0.03) * 100) / 100,
      }));
    },
    async churnSeries() {
      await latency();
      const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
      return months.map((period, i) => ({ period, churn: 0.03 - i * 0.0015 }));
    },
  };

  const otpChallenges = new Map<string, OtpChallenge>();
  const auth: AuthService = {
    async startSignup(input): Promise<OtpChallenge> {
      await latency(300);
      const challenge: OtpChallenge = {
        id: `otp_${Date.now()}`,
        channel: input.channel,
        destination: input.destination,
        status: 'sent',
        expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      };
      otpChallenges.set(challenge.id, challenge);
      return challenge;
    },
    async verifyOtp(challengeId, code) {
      await latency();
      const challenge = otpChallenges.get(challengeId);
      // Mock accepts any 6-digit code (demo convenience).
      const ok = /^\d{6}$/.test(code);
      if (ok && challenge) otpChallenges.set(challengeId, { ...challenge, status: 'verified' });
      return ok ? { ok, token: `tok_${challengeId}` } : { ok };
    },
  };

  const sessions = new Map<string, CheckoutSession>();
  const checkout: CheckoutService = {
    async createSession(tenantId, planId, subscriberId): Promise<CheckoutSession> {
      await latency(300);
      const plan = store.dataset(tenantId).plans.find((p) => p.id === planId);
      if (!plan) throw new Error(`Unknown plan: ${planId}`);
      const session: CheckoutSession = {
        id: `cs_${Date.now()}`,
        tenantId,
        planId,
        subscriberId,
        amount: plan.priceMonthly, // flat, all-inclusive — never metered
        currency: plan.currency,
        status: 'requires_payment',
        createdAt: new Date().toISOString(),
      };
      sessions.set(session.id, session);
      return session;
    },
    async confirm(sessionId, _paymentRef): Promise<Order> {
      await latency(500);
      const session = sessions.get(sessionId);
      if (!session) throw new Error(`Unknown session: ${sessionId}`);
      sessions.set(sessionId, { ...session, status: 'paid' });
      return {
        id: `ord_${Date.now()}`,
        tenantId: session.tenantId,
        subscriberId: session.subscriberId ?? 'guest',
        planId: session.planId,
        amount: session.amount,
        currency: session.currency,
        status: 'provisioning',
        createdAt: new Date().toISOString(),
      };
    },
  };

  const activation: ActivationService = {
    async issueEsim(tenantId): Promise<ActivationQr> {
      await latency(400);
      const net = store.getTenant(tenantId)?.network;
      const iccid = `${net?.iccidRange.start.slice(0, 6) ?? '899720'}${String(Date.now()).slice(-13)}`;
      const matchingId = `M-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
      const smdpAddress = `smdp.${tenantId}.orbit-mvno.example`;
      return {
        iccid,
        eid: `89${String(Date.now()).padStart(30, '0').slice(0, 30)}`,
        smdpAddress,
        matchingId,
        // Standard SGP.22 activation code an eSIM provider would issue.
        lpaString: `LPA:1$${smdpAddress}$${matchingId}`,
      };
    },
  };

  const notificationsByTenant = new Map<string, Notification[]>();
  const seedNotifications = (tenantId: string): Notification[] => {
    let list = notificationsByTenant.get(tenantId);
    if (!list) {
      const now = Date.now();
      list = [
        {
          id: `${tenantId}_ntf_welcome`,
          tenantId,
          kind: 'announcement',
          title: 'Welcome to the network',
          body: 'Your eSIM is active. Explore your perks.',
          ts: now - 86_400_000,
          read: false,
        },
        {
          id: `${tenantId}_ntf_usage`,
          tenantId,
          kind: 'usage_alert',
          title: 'Data check-in',
          body: "You're at 60% of your data this cycle — plenty left.",
          ts: now - 3_600_000,
          read: false,
        },
      ];
      notificationsByTenant.set(tenantId, list);
    }
    return list;
  };
  const notifications: NotificationService = {
    async broadcast(tenantId, input): Promise<Notification> {
      await latency(300);
      const list = seedNotifications(tenantId);
      const ntf: Notification = {
        id: `${tenantId}_ntf_${Date.now()}`,
        tenantId,
        kind: input.kind,
        title: input.title,
        body: input.body,
        ts: Date.now(),
        read: false,
      };
      list.unshift(ntf);
      return ntf;
    },
    async list(tenantId, subscriberId) {
      await latency();
      return seedNotifications(tenantId).filter(
        (n) => !n.subscriberId || n.subscriberId === subscriberId,
      );
    },
    async markRead(tenantId, id) {
      const list = seedNotifications(tenantId);
      const n = list.find((x) => x.id === id);
      if (n) n.read = true;
    },
  };

  return {
    tenants,
    catalog,
    subscriptions,
    portability,
    subscribers,
    billing,
    network,
    perks,
    travel,
    analytics,
    auth,
    checkout,
    activation,
    notifications,
  };
}
