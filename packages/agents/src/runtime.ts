import type { AgentRun, AgentStep } from '@orbit/domain';
import { getAgent } from './registry';
import { SimulatedProvider } from './providers/simulated';
import type {
  AgentContext,
  AgentInput,
  AgentProvider,
  AgentRunHandle,
  ApprovalDecision,
} from './types';

class Deferred<T> {
  promise: Promise<T>;
  resolve!: (v: T) => void;
  constructor() {
    this.promise = new Promise((res) => {
      this.resolve = res;
    });
  }
}

/** Minimal async channel: producers push, consumers `for await`. */
class StepChannel implements AsyncIterable<AgentStep> {
  private buffer: AgentStep[] = [];
  private waiting: ((r: IteratorResult<AgentStep>) => void) | null = null;
  private closed = false;

  push(step: AgentStep): void {
    if (this.waiting) {
      this.waiting({ value: step, done: false });
      this.waiting = null;
    } else {
      this.buffer.push(step);
    }
  }

  close(): void {
    this.closed = true;
    if (this.waiting) {
      this.waiting({ value: undefined as never, done: true });
      this.waiting = null;
    }
  }

  [Symbol.asyncIterator](): AsyncIterator<AgentStep> {
    return {
      next: () => {
        const next = this.buffer.shift();
        if (next) return Promise.resolve({ value: next, done: false });
        if (this.closed) return Promise.resolve({ value: undefined as never, done: true });
        return new Promise((resolve) => {
          this.waiting = resolve;
        });
      },
    };
  }
}

let runCounter = 0;

/**
 * The single agent runtime used by both apps (§9). It drives a
 * {@link AgentProvider} (simulated by default), accumulates an {@link AgentRun},
 * streams steps to the UI, and coordinates approval gates.
 */
export class AgentRuntime {
  constructor(private readonly provider: AgentProvider = new SimulatedProvider()) {}

  get providerName(): string {
    return this.provider.name;
  }

  run(agentKey: string, input: AgentInput, ctx: AgentContext): AgentRunHandle {
    const def = getAgent(agentKey);
    const run: AgentRun = {
      id: `run_${++runCounter}_${Date.now()}`,
      agentKey,
      tenantId: ctx.tenantId,
      status: 'thinking',
      steps: [],
    };
    const channel = new StepChannel();
    const resultDeferred = new Deferred<AgentRun>();
    let approval: Deferred<ApprovalDecision> | null = null;

    if (!def) {
      run.status = 'error';
      run.steps.push({ kind: 'message', payload: { text: `Unknown agent: ${agentKey}` }, ts: Date.now() });
      channel.close();
      resultDeferred.resolve(run);
      return {
        run,
        stream: channel,
        approve: () => {},
        reject: () => {},
        result: resultDeferred.promise,
      };
    }

    const pump = async () => {
      const gen = this.provider.generate(def, input, ctx);
      let sendBack: ApprovalDecision | undefined;
      try {
        for (;;) {
          const { value, done } = await gen.next(sendBack);
          sendBack = undefined;
          if (done) break;
          run.steps.push(value);
          channel.push(value);
          if (value.kind === 'approval') {
            run.status = 'awaiting_approval';
            approval = new Deferred<ApprovalDecision>();
            sendBack = await approval.promise;
            approval = null;
            run.status = 'thinking';
          }
        }
        run.status = run.status === 'error' ? 'error' : 'done';
      } catch (err) {
        run.status = 'error';
        run.steps.push({
          kind: 'message',
          payload: { text: err instanceof Error ? err.message : 'Agent error' },
          ts: Date.now(),
        });
        channel.push(run.steps[run.steps.length - 1]!);
      } finally {
        channel.close();
        resultDeferred.resolve(run);
      }
    };
    void pump();

    return {
      run,
      stream: channel,
      approve: () => approval?.resolve('approve'),
      reject: () => approval?.resolve('reject'),
      result: resultDeferred.promise,
    };
  }
}

/** Select a provider by env. Default `simulated`; `llm` is opt-in (§9, §15). */
export function createRuntime(
  env: Record<string, string | undefined> = {},
): AgentRuntime {
  // VercelAIProvider stays out of the default path so no LLM dependency or key
  // is required for the demo. Enabling it is an additive, isolated change.
  if (env.ORBIT_AGENT_PROVIDER === 'llm') {
    // Lazy require keeps the simulated path free of the (future) SDK import.
    // eslint-disable-next-line @typescript-eslint/no-var-requires, global-require
    throw new Error('LLM provider not enabled in this build. Default is simulated.');
  }
  return new AgentRuntime(new SimulatedProvider());
}
