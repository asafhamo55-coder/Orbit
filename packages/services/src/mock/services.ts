import type {
  MockHealth,
  NetworkConfig,
  Plan,
  PortEligibility,
  PortRequest,
  RevenueSnapshot,
  Subscriber,
  Subscription,
} from '@orbit/domain';
import { ALL_FEATURES_ON, type TenantConfig } from '@orbit/tenant';
import type {
  AnalyticsService,
  BillingService,
  BulkJob,
  CatalogService,
  DateRange,
  Kpis,
  ListQuery,
  NetworkService,
  OrbitServices,
  Page,
  PerksService,
  PortabilityService,
  SubscriberService,
  SubscriptionService,
  TenantService,
  TravelService,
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
  };
}
