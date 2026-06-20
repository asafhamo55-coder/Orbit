'use client';

import { Brain, Wrench, CheckCircle2, MessageSquare, ShieldQuestion } from 'lucide-react';
import type { AgentStep } from '@orbit/domain';
import { cn } from '@/lib/cn';

const ICON = {
  thought: Brain,
  tool_call: Wrench,
  tool_result: CheckCircle2,
  message: MessageSquare,
  approval: ShieldQuestion,
} as const;

function stepText(step: AgentStep): string {
  const p = step.payload as Record<string, unknown>;
  if (step.kind === 'thought' || step.kind === 'message') return String(p.text ?? '');
  if (step.kind === 'approval') return String(p.prompt ?? '');
  if (step.kind === 'tool_call') return `→ ${String(p.tool)}(${p.args ? JSON.stringify(p.args) : ''})`;
  if (step.kind === 'tool_result') return `✓ ${String(p.tool)} → ${JSON.stringify(p.result)}`;
  return '';
}

export function AgentRunView({ steps }: { steps: AgentStep[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map((step, i) => {
        const Icon = ICON[step.kind];
        const isTool = step.kind === 'tool_call' || step.kind === 'tool_result';
        return (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <Icon
              className={cn(
                'mt-0.5 size-4 shrink-0',
                step.kind === 'approval' ? 'text-gold' : 'text-cyan',
              )}
            />
            <span className={cn(isTool ? 'font-mono text-xs text-muted' : 'text-ivory/90')}>
              {stepText(step)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
