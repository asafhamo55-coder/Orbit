import { describe, expect, it } from 'vitest';
import { TenantConfigSchema } from './config';
import { SAMPLE_TENANTS, kochav, nova } from './tenants';
import { resolveTenantBySlug } from './resolve';

describe('sample tenants', () => {
  it('both sample tenants are valid TenantConfig', () => {
    for (const t of SAMPLE_TENANTS) {
      expect(() => TenantConfigSchema.parse(t)).not.toThrow();
    }
  });

  it('kochav defaults to Hebrew (forces RTL path)', () => {
    expect(kochav.defaultLocale).toBe('he');
    expect(kochav.currency).toBe('ILS');
  });

  it('nova defaults to English/USD', () => {
    expect(nova.defaultLocale).toBe('en');
    expect(nova.currency).toBe('USD');
  });

  it('resolves a tenant by slug, case-insensitively', () => {
    expect(resolveTenantBySlug('NOVA')?.id).toBe('nova');
    expect(resolveTenantBySlug('missing')).toBeUndefined();
  });
});
