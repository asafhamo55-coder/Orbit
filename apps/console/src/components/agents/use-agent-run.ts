'use client';

import { useCallback, useRef, useState } from 'react';
import type { AgentRunStatus, AgentStep } from '@orbit/domain';
import type { AgentContext, AgentInput, AgentRunHandle } from '@orbit/agents';
import { runtime } from '@/lib/agent-runtime';

/** Drives an agent run, streaming steps into React state with approval gates. */
export function useAgentRun() {
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [status, setStatus] = useState<AgentRunStatus>('idle');
  const handle = useRef<AgentRunHandle | null>(null);

  const start = useCallback((agentKey: string, input: AgentInput, ctx: AgentContext) => {
    setSteps([]);
    setStatus('thinking');
    const h = runtime.run(agentKey, input, ctx);
    handle.current = h;
    void (async () => {
      for await (const step of h.stream) {
        setSteps((prev) => [...prev, step]);
        if (step.kind === 'approval') setStatus('awaiting_approval');
      }
      const run = await h.result;
      setStatus(run.status);
    })();
  }, []);

  const approve = useCallback(() => {
    handle.current?.approve();
    setStatus('thinking');
  }, []);

  const reject = useCallback(() => {
    handle.current?.reject();
    setStatus('thinking');
  }, []);

  return { steps, status, start, approve, reject };
}
