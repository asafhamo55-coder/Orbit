'use client';

import { create } from 'zustand';
import type { Locale } from '@orbit/i18n';

/** Light client state (§3 — Zustand). Locale + copilot dock visibility. */
interface UiState {
  locale: Locale;
  copilotOpen: boolean;
  copilotAgent: string;
  setLocale: (locale: Locale) => void;
  toggleCopilot: (open?: boolean) => void;
  setCopilotAgent: (agentKey: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  locale: 'en',
  copilotOpen: false,
  copilotAgent: 'tenant-onboarding',
  setLocale: (locale) => set({ locale }),
  toggleCopilot: (open) => set((s) => ({ copilotOpen: open ?? !s.copilotOpen })),
  setCopilotAgent: (copilotAgent) => set({ copilotAgent }),
}));
