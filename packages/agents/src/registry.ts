import type { AgentDefinition } from './types';

/** All agents in the mesh (§9). Each = definition + simulated script + tools. */
export const AGENTS: Record<string, AgentDefinition> = {
  'tenant-onboarding': {
    key: 'tenant-onboarding',
    title: 'Tenant-Onboarding Agent',
    surface: 'console',
    tools: ['createTenant', 'suggestBrand', 'seedCatalog', 'configureNetwork'],
    description: 'Turns a short brief into a fully configured, themed tenant.',
  },
  'network-config': {
    key: 'network-config',
    title: 'Network-Config Agent',
    surface: 'console',
    tools: ['updateNetworkConfig', 'testConnection'],
    description: 'Translates intent into validated NetworkConfig changes.',
  },
  provisioning: {
    key: 'provisioning',
    title: 'Provisioning / Bulk Agent',
    surface: 'console',
    tools: ['bulkProvision', 'bulkStatus'],
    description: 'Ingests a range/CSV and runs a bulk subscription job.',
  },
  pricing: {
    key: 'pricing',
    title: 'Pricing / Catalog Agent',
    surface: 'console',
    tools: ['suggestPlanPricing', 'upsertPlan'],
    description: 'Proposes fixed-price plans and perk bundles from goals.',
  },
  billing: {
    key: 'billing',
    title: 'Billing / Accounting Agent',
    surface: 'console',
    tools: ['explainInvoice', 'summarizeSettlement'],
    description: 'Answers finance questions and flags anomalies.',
  },
  care: {
    key: 'care',
    title: 'Care Agent',
    surface: 'console',
    tools: ['lookupSubscriber', 'draftReply'],
    description: 'Drafts and handles subscriber support cases.',
  },
  campaign: {
    key: 'campaign',
    title: 'Campaign / Perks Agent',
    surface: 'console',
    tools: ['designCampaign', 'launchCampaign', 'allocateTickets'],
    description: 'Designs and schedules a fan campaign end to end.',
  },
  analytics: {
    key: 'analytics',
    title: 'Analytics Agent',
    surface: 'console',
    tools: ['queryKpis', 'generateChart'],
    description: 'Natural-language KPI querying with generated charts.',
  },
  'fan-concierge': {
    key: 'fan-concierge',
    title: 'Fan Concierge Agent',
    surface: 'fan',
    tools: ['changePlan', 'explainUsage', 'recommendPerk', 'bookTicket', 'buyTravelPass'],
    description: 'Conversational self-service front door for fans.',
  },
};

export function getAgent(key: string): AgentDefinition | undefined {
  return AGENTS[key];
}

export function listAgents(surface?: 'console' | 'fan'): AgentDefinition[] {
  const all = Object.values(AGENTS);
  return surface ? all.filter((a) => a.surface === surface) : all;
}
