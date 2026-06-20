import { baseTokens } from './base';
import type { BrandTokens, DesignTokens } from './types';

/**
 * Resolve a tenant's {@link BrandTokens} against the base ORBIT theme.
 * Anything the tenant omits falls back to base, so brand alignment holds.
 */
export function mergeBrand(brand?: BrandTokens): DesignTokens {
  if (!brand) return baseTokens;
  return {
    ...baseTokens,
    colors: { ...baseTokens.colors, ...brand.colors },
    gradients: { ...baseTokens.gradients, ...brand.gradients },
    typography: { ...baseTokens.typography, ...brand.typography },
    radius: { ...baseTokens.radius, ...brand.radius },
    space: baseTokens.space,
    motion: baseTokens.motion,
  };
}
