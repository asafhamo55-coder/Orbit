import type { DesignTokens } from './types';

/**
 * Base ORBIT theme — "signal-meets-stage": premium, dark. §12.
 * Per-tenant brands override these keys via {@link mergeBrand}.
 */
export const baseTokens: DesignTokens = {
  colors: {
    void: '#0B0614',
    panel: '#140C26',
    magenta: '#FF2E97',
    cyan: '#18E0FF',
    violet: '#7B3FF2',
    gold: '#F5C451',
    ivory: '#F2ECFF',
    muted: '#9A8CB8',
  },
  gradients: {
    signal: ['#FF2E97', '#7B3FF2', '#18E0FF'],
  },
  typography: {
    display: '"Bricolage Grotesque", system-ui, sans-serif',
    mono: '"Space Mono", ui-monospace, monospace',
    body: '"Inter", system-ui, sans-serif',
  },
  radius: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '24px',
    pill: '999px',
  },
  space: {
    unit: 4,
    scale: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96],
  },
  motion: {
    durationFast: 120,
    durationBase: 220,
    durationSlow: 420,
    easingStandard: 'cubic-bezier(0.2, 0, 0, 1)',
    easingEmphasized: 'cubic-bezier(0.3, 0, 0, 1)',
  },
};
