import { Faker, base, en, he } from '@faker-js/faker';
import type {
  Campaign,
  ExclusiveContent,
  FanTier,
  Invoice,
  Perk,
  PerkType,
  Plan,
  Subscriber,
  Subscription,
  Ticket,
  TravelPass,
} from '@orbit/domain';
import type { TenantConfig } from '@orbit/tenant';
import type { SeedOptions, TenantDataset } from './types';

/** Stable numeric seed from a tenant id so every demo render is identical. */
function seedFor(tenantId: string): number {
  let h = 2166136261;
  for (let i = 0; i < tenantId.length; i++) {
    h ^= tenantId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const TIERS: FanTier[] = ['listener', 'regular', 'superfan', 'inner_circle'];

function makeFaker(tenant: TenantConfig): Faker {
  // Hebrew locale data for `kochav` so names/strings read natively.
  const locale = tenant.defaultLocale === 'he' ? [he, en, base] : [en, base];
  const faker = new Faker({ locale });
  faker.seed(seedFor(tenant.id));
  return faker;
}

function buildPlans(tenant: TenantConfig): Plan[] {
  const c = tenant.currency;
  const t = tenant.id;
  const unit = c === 'ILS' ? 3.6 : 1;
  const p = (usd: number) => Math.round(usd * unit);
  return [
    {
      id: `${t}_plan_starter`,
      tenantId: t,
      name: 'Starter',
      priceMonthly: p(15),
      currency: c,
      allowances: { voiceMin: 'unlimited', sms: 'unlimited', dataGb: 10 },
      features: ['voice', 'data', 'sms', '5g'],
      audience: 'standard',
    },
    {
      id: `${t}_plan_fan`,
      tenantId: t,
      name: 'Fan',
      priceMonthly: p(25),
      currency: c,
      allowances: { voiceMin: 'unlimited', sms: 'unlimited', dataGb: 'unlimited' },
      features: ['voice', 'data', 'sms', '5g', 'zero_rated', 'perk'],
      zeroRated: ['artist-streaming'],
      perkBundleId: `${t}_bundle_fan`,
      audience: 'fan',
    },
    {
      id: `${t}_plan_vip`,
      tenantId: t,
      name: 'VIP Inner Circle',
      priceMonthly: p(40),
      currency: c,
      allowances: { voiceMin: 'unlimited', sms: 'unlimited', dataGb: 'unlimited' },
      features: ['voice', 'data', 'sms', '5g', 'roaming', 'zero_rated', 'perk'],
      zeroRated: ['artist-streaming'],
      perkBundleId: `${t}_bundle_vip`,
      audience: 'vip',
    },
    {
      id: `${t}_plan_family`,
      tenantId: t,
      name: 'Family',
      priceMonthly: p(60),
      currency: c,
      allowances: { voiceMin: 'unlimited', sms: 'unlimited', dataGb: 'unlimited' },
      features: ['voice', 'data', 'sms', '5g', 'roaming'],
      audience: 'family',
    },
  ];
}

function buildSubscribers(tenant: TenantConfig, faker: Faker, count: number): Subscriber[] {
  const out: Subscriber[] = [];
  for (let i = 0; i < count; i++) {
    const tier = faker.helpers.weightedArrayElement([
      { weight: 50, value: TIERS[0]! },
      { weight: 30, value: TIERS[1]! },
      { weight: 15, value: TIERS[2]! },
      { weight: 5, value: TIERS[3]! },
    ]);
    out.push({
      id: `${tenant.id}_sub_${i}`,
      tenantId: tenant.id,
      name: faker.person.fullName(),
      msisdn: `${tenant.country === 'IL' ? '+97250' : '+1555'}${faker.string.numeric(6)}`,
      tier,
      points: faker.number.int({ min: 0, max: 50000 }),
      locale: faker.helpers.arrayElement(tenant.supportedLocales),
      usage: {
        dataGbUsed: faker.number.float({ min: 0, max: 40, fractionDigits: 1 }),
        voiceMinUsed: faker.number.int({ min: 0, max: 1200 }),
        smsUsed: faker.number.int({ min: 0, max: 400 }),
        period: '2026-06',
      },
    });
  }
  return out;
}

function buildSubscriptions(
  tenant: TenantConfig,
  faker: Faker,
  subscribers: Subscriber[],
  plans: Plan[],
): Subscription[] {
  return subscribers.map((s, i) => {
    const plan = faker.helpers.arrayElement(plans);
    const status = faker.helpers.weightedArrayElement([
      { weight: 80, value: 'active' as const },
      { weight: 8, value: 'suspended' as const },
      { weight: 8, value: 'pending' as const },
      { weight: 4, value: 'porting' as const },
    ]);
    return {
      id: `${tenant.id}_subn_${i}`,
      tenantId: tenant.id,
      planId: plan.id,
      subscriberId: s.id,
      status,
      sim: {
        type: 'esim',
        iccid: `8997${faker.string.numeric(15)}`,
        eid: faker.string.numeric(32),
        activation: status === 'pending' ? 'pending' : 'activated',
      },
      startedAt: faker.date.past({ years: 2 }).toISOString(),
      ...(status === 'porting'
        ? { portIn: { msisdn: s.msisdn, status: 'pending' as const } }
        : {}),
    };
  });
}

function buildInvoices(
  tenant: TenantConfig,
  faker: Faker,
  subscribers: Subscriber[],
  plans: Plan[],
): Invoice[] {
  return subscribers.slice(0, Math.min(subscribers.length, 400)).map((s, i) => {
    const plan = faker.helpers.arrayElement(plans);
    return {
      id: `${tenant.id}_inv_${i}`,
      tenantId: tenant.id,
      subscriberId: s.id,
      amount: plan.priceMonthly,
      currency: tenant.currency,
      period: '2026-06',
      status: faker.helpers.weightedArrayElement([
        { weight: 85, value: 'paid' as const },
        { weight: 10, value: 'due' as const },
        { weight: 5, value: 'overdue' as const },
      ]),
    };
  });
}

function buildPerks(tenant: TenantConfig): Perk[] {
  const t = tenant.id;
  const defs: Array<{ type: PerkType; title: string; tier: FanTier }> = [
    { type: 'ticket_presale', title: 'Tour presale — 24h early', tier: 'regular' },
    { type: 'ticket_discount', title: 'Member ticket pricing', tier: 'listener' },
    { type: 'member_show', title: 'Members-only intimate show', tier: 'superfan' },
    { type: 'drop', title: 'Limited merch drop', tier: 'regular' },
    { type: 'exclusive_content', title: 'Unreleased track — early listen', tier: 'superfan' },
    { type: 'voice_drop', title: 'Personal voice note from the artist', tier: 'inner_circle' },
    { type: 'geo_unlock', title: 'City-unlock secret set', tier: 'superfan' },
    { type: 'charity_roundup', title: 'Round-up for the cause', tier: 'listener' },
  ];
  return defs.map((d, i) => ({
    id: `${t}_perk_${i}`,
    tenantId: t,
    type: d.type,
    title: d.title,
    description: `${tenant.artist.name}: ${d.title}.`,
    tierRequired: d.tier,
    inventory: d.type.startsWith('ticket') ? 500 : undefined,
  }));
}

function buildCampaigns(tenant: TenantConfig, perks: Perk[]): Campaign[] {
  return [
    {
      id: `${tenant.id}_camp_drop`,
      tenantId: tenant.id,
      name: 'Summer Drop + Presale',
      perks: perks.slice(0, 3).map((p) => p.id),
      audience: 'fan',
      schedule: { start: '2026-07-01T00:00:00.000Z', end: '2026-07-14T00:00:00.000Z' },
      status: 'scheduled',
    },
  ];
}

function buildExclusive(tenant: TenantConfig): ExclusiveContent[] {
  return [
    {
      id: `${tenant.id}_ex_1`,
      tenantId: tenant.id,
      kind: 'unreleased_track',
      title: 'Untitled (work in progress)',
      canFeedback: true,
    },
    {
      id: `${tenant.id}_ex_2`,
      tenantId: tenant.id,
      kind: 'bts_video',
      title: 'Studio session — behind the scenes',
      canFeedback: false,
    },
  ];
}

function buildTickets(tenant: TenantConfig, faker: Faker): Ticket[] {
  const unit = tenant.currency === 'ILS' ? 3.6 : 1;
  return Array.from({ length: 4 }, (_, i) => {
    const price = Math.round(faker.number.int({ min: 60, max: 180 }) * unit);
    return {
      id: `${tenant.id}_tkt_${i}`,
      tenantId: tenant.id,
      eventName: `${tenant.artist.name} Live ${2026 + i}`,
      venue: faker.location.city(),
      date: faker.date.future({ years: 1 }).toISOString(),
      price,
      memberPrice: Math.round(price * 0.8),
      allocation: faker.number.int({ min: 50, max: 500 }),
    };
  });
}

function buildTravelPasses(tenant: TenantConfig): TravelPass[] {
  const c = tenant.currency;
  const unit = c === 'ILS' ? 3.6 : 1;
  const p = (usd: number) => Math.round(usd * unit);
  return [
    {
      id: `${tenant.id}_travel_eu_week`,
      tenantId: tenant.id,
      name: 'Europe — 7 days',
      scope: { type: 'region', codes: ['EU'] },
      duration: 'week',
      dataGb: 10,
      price: p(19),
      currency: c,
      includes: ['data', 'voice', 'sms'],
    },
    {
      id: `${tenant.id}_travel_global_day`,
      tenantId: tenant.id,
      name: 'Global — 1 day',
      scope: { type: 'global', codes: ['*'] },
      duration: 'day',
      dataGb: 2,
      price: p(7),
      currency: c,
      includes: ['data'],
    },
  ];
}

/** Build the full deterministic dataset for a tenant. Same input → same output. */
export function buildTenantDataset(tenant: TenantConfig, opts: SeedOptions = {}): TenantDataset {
  const faker = makeFaker(tenant);
  const count = opts.subscriberCount ?? 800;
  const plans = buildPlans(tenant);
  const subscribers = buildSubscribers(tenant, faker, count);
  const subscriptions = buildSubscriptions(tenant, faker, subscribers, plans);
  const invoices = buildInvoices(tenant, faker, subscribers, plans);
  const perks = buildPerks(tenant);
  return {
    tenantId: tenant.id,
    plans,
    subscribers,
    subscriptions,
    invoices,
    perks,
    campaigns: buildCampaigns(tenant, perks),
    exclusiveContent: buildExclusive(tenant),
    tickets: buildTickets(tenant, faker),
    travelPasses: buildTravelPasses(tenant),
  };
}
