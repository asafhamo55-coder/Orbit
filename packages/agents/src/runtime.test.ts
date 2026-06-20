import { describe, expect, it } from 'vitest';
import { AgentRuntime } from './runtime';

async function drain(handle: ReturnType<AgentRuntime['run']>, autoApprove = true) {
  const kinds: string[] = [];
  for await (const step of handle.stream) {
    kinds.push(step.kind);
    if (step.kind === 'approval') {
      if (autoApprove) handle.approve();
      else handle.reject();
    }
  }
  return { kinds, run: await handle.result };
}

describe('AgentRuntime (simulated)', () => {
  it('streams steps and completes when approved', async () => {
    const rt = new AgentRuntime();
    const handle = rt.run('tenant-onboarding', { prompt: 'Israeli pop duo, Hebrew, 3 plans' }, {
      surface: 'console',
      tenantId: 'nova',
    });
    const { kinds, run } = await drain(handle, true);
    expect(kinds).toContain('thought');
    expect(kinds).toContain('approval');
    expect(kinds).toContain('tool_call');
    expect(run.status).toBe('done');
  });

  it('halts the flow when an approval gate is rejected', async () => {
    const rt = new AgentRuntime();
    const handle = rt.run('network-config', { prompt: 'add EU roaming' }, { surface: 'console' });
    const { kinds, run } = await drain(handle, false);
    expect(kinds).toContain('approval');
    // After rejection a final stop message is emitted and run completes.
    expect(run.status).toBe('done');
    expect(run.steps.some((s) => s.kind === 'tool_call' && (s.payload as { tool: string }).tool === 'testConnection')).toBe(false);
  });

  it('errors clearly for an unknown agent', async () => {
    const rt = new AgentRuntime();
    const handle = rt.run('does-not-exist', {}, { surface: 'console' });
    const run = await handle.result;
    expect(run.status).toBe('error');
  });
});
