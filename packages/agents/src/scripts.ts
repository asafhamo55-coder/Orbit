import type { AgentContext, AgentInput } from './types';

/** A scripted step the SimulatedProvider replays as a realistic stream. */
export type ScriptedStep =
  | { kind: 'thought'; text: string; delay?: number }
  | { kind: 'tool_call'; tool: string; args?: unknown; delay?: number }
  | { kind: 'tool_result'; tool: string; result: unknown; delay?: number }
  | { kind: 'message'; text: string; delay?: number }
  | { kind: 'approval'; prompt: string };

export type ScriptFn = (input: AgentInput, ctx: AgentContext) => ScriptedStep[];

const brief = (input: AgentInput) =>
  typeof input.prompt === 'string' && input.prompt.length ? input.prompt : 'a new artist MVNO';

/**
 * Deterministic, zero-dependency scripts per agent (§9). They reference the
 * same mock-service tool surface a real LLM would call, so the UI is identical
 * whether the provider is simulated or real.
 */
export const SCRIPTS: Record<string, ScriptFn> = {
  'tenant-onboarding': (input) => [
    { kind: 'thought', text: `Parsing brief: “${brief(input)}”.` },
    { kind: 'thought', text: 'Inferring locale, currency, brand vibe and a starter catalog.' },
    { kind: 'tool_call', tool: 'suggestBrand', args: { from: brief(input) } },
    {
      kind: 'tool_result',
      tool: 'suggestBrand',
      result: { palette: 'electric-magenta', font: 'Bricolage Grotesque' },
    },
    { kind: 'tool_call', tool: 'seedCatalog', args: { plans: 3, tiers: ['fan', 'vip'] } },
    { kind: 'tool_result', tool: 'seedCatalog', result: { plans: 3 } },
    { kind: 'approval', prompt: 'Create this tenant with the proposed brand, network and 3 plans?' },
    { kind: 'tool_call', tool: 'createTenant', args: { brief: brief(input) } },
    { kind: 'tool_result', tool: 'createTenant', result: { ok: true } },
    { kind: 'message', text: 'Tenant created and themed. It is live in the switcher.' },
  ],
  'network-config': (input) => [
    { kind: 'thought', text: `Interpreting: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'updateNetworkConfig', args: { roaming: ['EU'], rats: ['4G', '5G'] } },
    { kind: 'tool_result', tool: 'updateNetworkConfig', result: { status: 'draft' } },
    { kind: 'approval', prompt: 'Apply network changes and run a connection test?' },
    { kind: 'tool_call', tool: 'testConnection' },
    { kind: 'tool_result', tool: 'testConnection', result: { ok: true, latencyMs: 32 } },
    { kind: 'message', text: 'Network updated and connection test passed (mock).' },
  ],
  provisioning: (input) => {
    const count = Number(input.count ?? 5000);
    return [
      { kind: 'thought', text: `Preparing to provision ${count} subscribers from the supplied range.` },
      { kind: 'approval', prompt: `Provision ${count} eSIM subscriptions now?` },
      { kind: 'tool_call', tool: 'bulkProvision', args: { count } },
      { kind: 'tool_result', tool: 'bulkProvision', result: { jobId: 'job_mock' } },
      { kind: 'message', text: `Bulk job started — streaming progress to ${count}.` },
    ];
  },
  pricing: (input) => [
    { kind: 'thought', text: `Designing plans for: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'suggestPlanPricing', args: { goal: brief(input) } },
    {
      kind: 'tool_result',
      tool: 'suggestPlanPricing',
      result: { name: 'VIP', priceMonthly: 99, perks: ['presale', 'zero-rated streaming'] },
    },
    { kind: 'approval', prompt: 'Add the proposed VIP plan to the catalog?' },
    { kind: 'tool_call', tool: 'upsertPlan' },
    { kind: 'tool_result', tool: 'upsertPlan', result: { ok: true } },
    { kind: 'message', text: 'Fixed-price VIP plan added — all-inclusive, no overage.' },
  ],
  billing: (input) => [
    { kind: 'thought', text: `Looking into: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'summarizeSettlement' },
    { kind: 'tool_result', tool: 'summarizeSettlement', result: { settlementToHost: '35% of MRR' } },
    { kind: 'message', text: 'Settlement to host is ~35% of MRR; no anomalies detected this period.' },
  ],
  care: (input) => [
    { kind: 'thought', text: `Reviewing case: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'lookupSubscriber' },
    { kind: 'tool_result', tool: 'lookupSubscriber', result: { tier: 'superfan', status: 'active' } },
    { kind: 'message', text: 'Drafted a reply resolving the case. Review before sending.' },
  ],
  campaign: (input) => [
    { kind: 'thought', text: `Composing a campaign for: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'designCampaign', args: { mix: ['drop', 'presale', 'member_show'] } },
    { kind: 'tool_result', tool: 'designCampaign', result: { perks: 3 } },
    { kind: 'approval', prompt: 'Schedule this drop + presale + member show?' },
    { kind: 'tool_call', tool: 'launchCampaign' },
    { kind: 'tool_result', tool: 'launchCampaign', result: { status: 'scheduled' } },
    { kind: 'message', text: 'Campaign scheduled across the fan base.' },
  ],
  analytics: (input) => [
    { kind: 'thought', text: `Querying KPIs for: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'queryKpis', args: { metric: 'arpu' } },
    { kind: 'tool_result', tool: 'queryKpis', result: { arpu: 24.8, churn: 0.021 } },
    { kind: 'tool_call', tool: 'generateChart', args: { type: 'line' } },
    { kind: 'tool_result', tool: 'generateChart', result: { chart: 'arpu-6mo' } },
    { kind: 'message', text: 'ARPU is trending up; churn is 2.1% and falling.' },
  ],
  'fan-concierge': (input) => [
    { kind: 'thought', text: `Understanding your request: “${brief(input)}”.` },
    { kind: 'tool_call', tool: 'recommendPerk', args: { tier: 'superfan' } },
    {
      kind: 'tool_result',
      tool: 'recommendPerk',
      result: { perk: 'Members-only show', action: 'reserve' },
    },
    { kind: 'message', text: 'I found a members-only show you can reserve, and you can upgrade to unlock presale. Want me to do either?' },
  ],
};
