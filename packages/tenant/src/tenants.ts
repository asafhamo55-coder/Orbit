import type { NetworkConfig } from '@orbit/domain';
import { ALL_FEATURES_ON, type TenantConfig } from './config';

function baseNetwork(overrides: Partial<NetworkConfig> = {}): NetworkConfig {
  return {
    hostMno: 'Host-A (mock)',
    status: 'connected',
    rats: ['4G', '5G'],
    apn: 'orbit.mvno',
    imsiRange: { start: '425010000000000', end: '425010000099999' },
    msisdnRange: { start: '+15550000000', end: '+15550099999' },
    iccidRange: { start: '8997200000000000000', end: '8997200000009999999' },
    voice: { enabled: true, tech: 'VoLTE' },
    sms: { enabled: true },
    roaming: { enabled: true, regions: ['EU', 'NA'] },
    wholesaleRateCard: { voicePerMin: 0.008, smsPer: 0.004, dataPerGb: 1.2 },
    ...overrides,
  };
}

/**
 * `nova` — NOVA Mobile, US pop superstar. English-default, USD,
 * electric-magenta brand. Proves the LTR/English path.
 */
export const nova: TenantConfig = {
  id: 'nova',
  slug: 'nova',
  displayName: 'NOVA Mobile',
  country: 'US',
  defaultLocale: 'en',
  supportedLocales: ['en', 'he'],
  currency: 'USD',
  brand: {
    colors: {
      magenta: '#FF2E97',
      violet: '#7B3FF2',
      cyan: '#18E0FF',
    },
    gradients: { signal: ['#FF2E97', '#7B3FF2', '#18E0FF'] },
  },
  features: ALL_FEATURES_ON,
  artist: {
    name: 'NOVA',
    tagline: 'Join the supernova.',
    vibe: 'electric pop, stadium-scale, hyperonline',
  },
  network: baseNetwork(),
  planCatalogId: 'cat_nova',
};

/**
 * `kochav` — כוכב מובייל / Kochav Mobile, Israeli artist collective.
 * Hebrew-default (RTL), ILS, gold/violet brand. Forces correct RTL +
 * Hebrew + currency/locale handling from the start (§5).
 */
export const kochav: TenantConfig = {
  id: 'kochav',
  slug: 'kochav',
  displayName: 'כוכב מובייל',
  country: 'IL',
  defaultLocale: 'he',
  supportedLocales: ['he', 'en'],
  currency: 'ILS',
  brand: {
    colors: {
      magenta: '#F5C451', // gold as primary accent
      violet: '#7B3FF2',
      cyan: '#C9A227',
      gold: '#F5C451',
    },
    gradients: { signal: ['#F5C451', '#7B3FF2', '#C9A227'] },
  },
  features: ALL_FEATURES_ON,
  artist: {
    name: 'כוכב',
    tagline: 'הצטרפו למסלול.',
    vibe: 'מזרחית-אלקטרונית, קולקטיב, קהילתי',
  },
  network: baseNetwork({
    apn: 'kochav.mvno',
    imsiRange: { start: '425030000000000', end: '425030000099999' },
    msisdnRange: { start: '+97250000000', end: '+97250099999' },
    roaming: { enabled: true, regions: ['EU', 'ME'] },
    wholesaleRateCard: { voicePerMin: 0.03, smsPer: 0.01, dataPerGb: 3.5 },
  }),
  planCatalogId: 'cat_kochav',
};

export const SAMPLE_TENANTS: TenantConfig[] = [nova, kochav];
