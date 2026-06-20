import { describe, expect, it } from 'vitest';
import { baseTokens, mergeBrand, tokensToCssVars } from './index';

describe('tokens', () => {
  it('merges a tenant brand over the base theme', () => {
    const merged = mergeBrand({ colors: { magenta: '#F5C451' } });
    expect(merged.colors.magenta).toBe('#F5C451');
    // untouched keys fall back to base
    expect(merged.colors.void).toBe(baseTokens.colors.void);
  });

  it('returns the base theme when no brand is given', () => {
    expect(mergeBrand()).toBe(baseTokens);
  });

  it('compiles tokens to namespaced CSS variables', () => {
    const vars = tokensToCssVars(baseTokens);
    expect(vars['--orbit-color-magenta']).toBe('#FF2E97');
    expect(vars['--orbit-gradient-signal']).toContain('linear-gradient');
    expect(vars['--orbit-radius-pill']).toBe('999px');
  });
});
