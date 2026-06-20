'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { listAgents } from '@orbit/agents';
import { useUiStore } from '@/lib/ui-store';
import { useTenant } from '@/providers/tenant-provider';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';
import { AgentRunView } from './agent-run-view';
import { useAgentRun } from './use-agent-run';

const CONSOLE_AGENTS = listAgents('console');

/**
 * Dockable, context-aware copilot present on every console screen (§9 pattern 1).
 * Runs any console agent with a visible step timeline and approval gates.
 */
export function CopilotDock() {
  const t = useTranslations();
  const tenant = useTenant();
  const open = useUiStore((s) => s.copilotOpen);
  const toggle = useUiStore((s) => s.toggleCopilot);
  const agentKey = useUiStore((s) => s.copilotAgent);
  const setAgent = useUiStore((s) => s.setCopilotAgent);
  const locale = useUiStore((s) => s.locale);
  const [prompt, setPrompt] = useState('');
  const { steps, status, start, approve, reject } = useAgentRun();

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          className="fixed inset-inline-end-0 inset-block-0 z-50 flex w-[380px] max-w-[90vw] flex-col border-s border-muted/20 bg-panel/95 backdrop-blur-xl"
          style={{ insetInlineEnd: 0, top: 0, bottom: 0, position: 'fixed' }}
        >
          <header className="flex items-center justify-between border-b border-muted/20 p-4">
            <span className="flex items-center gap-2 font-display font-semibold">
              <Sparkles className="size-4 text-magenta" />
              {t('console.copilot')}
            </span>
            <button onClick={() => toggle(false)} aria-label={t('common.cancel')}>
              <X className="size-4 text-muted hover:text-ivory" />
            </button>
          </header>

          <div className="flex flex-col gap-3 border-b border-muted/20 p-4">
            <select
              value={agentKey}
              onChange={(e) => setAgent(e.target.value)}
              className="rounded-md border border-muted/30 bg-void px-3 py-2 text-sm text-ivory"
            >
              {CONSOLE_AGENTS.map((a) => (
                <option key={a.key} value={a.key}>
                  {a.title}
                </option>
              ))}
            </select>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={2}
              placeholder="Israeli pop duo, Hebrew, 3 plans…"
              className="resize-none rounded-md border border-muted/30 bg-void px-3 py-2 text-sm text-ivory placeholder:text-muted/60"
            />
            <Button
              onClick={() => start(agentKey, { prompt }, { surface: 'console', tenantId: tenant.id, locale })}
              disabled={status === 'thinking' || status === 'awaiting_approval'}
            >
              {t('agents.run')}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {status === 'idle' ? (
              <p className="text-sm text-muted">{tenant.displayName} · {tenant.artist.tagline}</p>
            ) : null}
            <AgentRunView steps={steps} />
            {status === 'thinking' ? (
              <p className="mt-3 animate-pulse text-xs text-muted">{t('agents.thinking')}</p>
            ) : null}
            {status === 'awaiting_approval' ? (
              <div className="mt-4 flex flex-col gap-2 rounded-md border border-gold/40 bg-gold/10 p-3">
                <StatusPill tone="warn">{t('agents.awaitingApproval')}</StatusPill>
                <div className="flex gap-2">
                  <Button onClick={approve} className="flex-1">
                    {t('agents.approve')}
                  </Button>
                  <Button onClick={reject} variant="outline" className="flex-1">
                    {t('agents.reject')}
                  </Button>
                </div>
              </div>
            ) : null}
            {status === 'done' ? (
              <div className="mt-3">
                <StatusPill tone="ok">{t('agents.done')}</StatusPill>
              </div>
            ) : null}
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
