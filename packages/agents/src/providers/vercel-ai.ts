import type { AgentStep } from '@orbit/domain';
import type { AgentContext, AgentDefinition, AgentInput, AgentProvider } from '../types';

/**
 * Real-LLM provider scaffold. Present in code, OFF by default, no keys
 * committed (§2, §9). When `ORBIT_AGENT_PROVIDER=llm` and an enterprise LLM is
 * configured via env (Anthropic / Azure OpenAI / Bedrock), this wraps the
 * Vercel AI SDK behind the SAME `generate()` contract as SimulatedProvider, so
 * the UI never changes.
 *
 * Intentionally not wired to the SDK here to keep the demo dependency-free and
 * credential-free. Swapping it in is an isolated, additive change.
 */
export class VercelAIProvider implements AgentProvider {
  readonly name = 'vercel-ai' as const;

  // eslint-disable-next-line require-yield
  async *generate(
    _def: AgentDefinition,
    _input: AgentInput,
    _ctx: AgentContext,
  ): AsyncGenerator<AgentStep, void, 'approve' | 'reject' | undefined> {
    throw new Error(
      'VercelAIProvider is disabled. Set ORBIT_AGENT_PROVIDER=llm and provide enterprise LLM credentials to enable.',
    );
  }
}
