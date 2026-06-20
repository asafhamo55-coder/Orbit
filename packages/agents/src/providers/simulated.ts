import type { AgentStep } from '@orbit/domain';
import { SCRIPTS, type ScriptedStep } from '../scripts';
import type { AgentContext, AgentDefinition, AgentInput, AgentProvider } from '../types';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function toStep(s: ScriptedStep): AgentStep {
  const ts = Date.now();
  switch (s.kind) {
    case 'thought':
      return { kind: 'thought', payload: { text: s.text }, ts };
    case 'message':
      return { kind: 'message', payload: { text: s.text }, ts };
    case 'tool_call':
      return { kind: 'tool_call', payload: { tool: s.tool, args: s.args }, ts };
    case 'tool_result':
      return { kind: 'tool_result', payload: { tool: s.tool, result: s.result }, ts };
    case 'approval':
      return { kind: 'approval', payload: { prompt: s.prompt }, ts };
  }
}

/**
 * Default provider: deterministic, scripted, zero external dependencies (§9).
 * Streams realistic thoughts/tool-calls/results and pauses at approval gates
 * until the runtime feeds back a decision.
 */
export class SimulatedProvider implements AgentProvider {
  readonly name = 'simulated' as const;

  async *generate(
    def: AgentDefinition,
    input: AgentInput,
    ctx: AgentContext,
  ): AsyncGenerator<AgentStep, void, 'approve' | 'reject' | undefined> {
    const script = SCRIPTS[def.key];
    if (!script) {
      yield toStep({ kind: 'message', text: `No script for agent “${def.key}”.` });
      return;
    }
    for (const scripted of script(input, ctx)) {
      if (scripted.kind === 'approval') {
        const decision = yield toStep(scripted);
        if (decision === 'reject') {
          yield toStep({ kind: 'message', text: 'Stopped — no changes were made.' });
          return;
        }
        continue;
      }
      await wait(scripted.delay ?? 350 + Math.random() * 300);
      yield toStep(scripted);
    }
  }
}
