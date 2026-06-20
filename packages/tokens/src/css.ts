import type { DesignTokens } from './types';

/**
 * Compile resolved {@link DesignTokens} to CSS custom properties for the web
 * (Operator Console + Expo Web). Returns a `{ '--orbit-…': value }` map that
 * can be spread onto a style attribute or serialized into a `:root` block.
 */
export function tokensToCssVars(t: DesignTokens): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [key, value] of Object.entries(t.colors)) {
    vars[`--orbit-color-${key}`] = value;
  }
  t.gradients.signal.forEach((stop, i) => {
    vars[`--orbit-gradient-signal-${i}`] = stop;
  });
  vars['--orbit-gradient-signal'] =
    `linear-gradient(120deg, ${t.gradients.signal.join(', ')})`;

  vars['--orbit-font-display'] = t.typography.display;
  vars['--orbit-font-mono'] = t.typography.mono;
  vars['--orbit-font-body'] = t.typography.body;

  for (const [key, value] of Object.entries(t.radius)) {
    vars[`--orbit-radius-${key}`] = value;
  }

  vars['--orbit-motion-fast'] = `${t.motion.durationFast}ms`;
  vars['--orbit-motion-base'] = `${t.motion.durationBase}ms`;
  vars['--orbit-motion-slow'] = `${t.motion.durationSlow}ms`;
  vars['--orbit-ease-standard'] = t.motion.easingStandard;
  vars['--orbit-ease-emphasized'] = t.motion.easingEmphasized;

  return vars;
}

/** Serialize CSS vars into an inline `:root { … }` stylesheet string. */
export function tokensToCssRoot(t: DesignTokens, selector = ':root'): string {
  const body = Object.entries(tokensToCssVars(t))
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}
