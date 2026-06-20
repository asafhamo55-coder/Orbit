import { describe, expect, it } from 'vitest';
import { nova } from '@orbit/tenant';
import { buildTenantDataset } from './seed';

describe('buildTenantDataset', () => {
  it('is deterministic for a given tenant + seed', () => {
    const a = buildTenantDataset(nova, { subscriberCount: 50 });
    const b = buildTenantDataset(nova, { subscriberCount: 50 });
    expect(a.subscribers[0]?.name).toBe(b.subscribers[0]?.name);
    expect(a.subscribers.map((s) => s.id)).toEqual(b.subscribers.map((s) => s.id));
  });

  it('every entity carries the tenant id (mock isolation)', () => {
    const ds = buildTenantDataset(nova, { subscriberCount: 20 });
    expect(ds.subscribers.every((s) => s.tenantId === 'nova')).toBe(true);
    expect(ds.subscriptions.every((s) => s.tenantId === 'nova')).toBe(true);
    expect(ds.plans.every((p) => p.tenantId === 'nova')).toBe(true);
  });

  it('all SIMs are eSIM (no physical SIM exists)', () => {
    const ds = buildTenantDataset(nova, { subscriberCount: 30 });
    expect(ds.subscriptions.every((s) => s.sim.type === 'esim')).toBe(true);
  });
});
