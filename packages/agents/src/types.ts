import type { AgentRun, AgentStep } from '@orbit/domain';

/** Where an agent can run from + which surface invoked it. */
export interface AgentContext {
  tenantId?: string;
  locale?: 'en' | 'he';
  surface: 'console' | 'fan';
}

export type AgentInput = Record<string, unknown> & { prompt?: string };

/** A single agent: identity + which UI surfaces expose it. */
export interface AgentDefinition {
  key: string;
  /** i18n key or label for display. */
  title: string;
  surface: 'console' | 'fan';
  /** Tool names this agent may call (mock services act as tools, §9). */
  tools: string[];
  description: string;
}

/** Decision fed back into an approval gate. */
export type ApprovalDecision = 'approve' | 'reject';

/**
 * A provider produces the step stream for a run. Approval steps are handled by
 * the runtime: when the generator yields an `approval` step it suspends until
 * the runtime sends back an {@link ApprovalDecision} via `.next(decision)`.
 * SimulatedProvider ships by default; VercelAIProvider implements the same
 * contract against a real LLM (§9).
 */
export interface AgentProvider {
  readonly name: 'simulated' | 'vercel-ai';
  generate(
    def: AgentDefinition,
    input: AgentInput,
    ctx: AgentContext,
  ): AsyncGenerator<AgentStep, void, ApprovalDecision | undefined>;
}

/** Live handle the UI consumes — stream steps, drive approval, await result. */
export interface AgentRunHandle {
  run: AgentRun;
  stream: AsyncIterable<AgentStep>;
  approve(): void;
  reject(): void;
  result: Promise<AgentRun>;
}
