import { z } from 'zod';

/** A single streamed step in an agent run (§8). */
export const AgentStepSchema = z.object({
  kind: z.enum(['thought', 'tool_call', 'tool_result', 'message', 'approval']),
  payload: z.unknown(),
  ts: z.number(),
});
export type AgentStep = z.infer<typeof AgentStepSchema>;

export const AgentRunStatusSchema = z.enum([
  'idle',
  'thinking',
  'awaiting_approval',
  'done',
  'error',
]);
export type AgentRunStatus = z.infer<typeof AgentRunStatusSchema>;

export const AgentRunSchema = z.object({
  id: z.string(),
  agentKey: z.string(),
  tenantId: z.string().optional(),
  status: AgentRunStatusSchema,
  steps: z.array(AgentStepSchema),
});
export type AgentRun = z.infer<typeof AgentRunSchema>;
