import { describe, expect, it } from 'vitest';
import { createMockServices } from './mock/services';

describe('mock services', () => {
  it('lists both sample tenants', async () => {
    const svc = createMockServices();
    const tenants = await svc.tenants.list();
    expect(tenants.map((t) => t.id).sort()).toEqual(['kochav', 'nova']);
  });

  it('paginates subscriptions per tenant', async () => {
    const svc = createMockServices();
    const page = await svc.subscriptions.list('nova', { offset: 0, limit: 10 });
    expect(page.rows).toHaveLength(10);
    expect(page.total).toBeGreaterThan(10);
  });

  it('computes revenue only from active subscriptions', async () => {
    const svc = createMockServices();
    const rev = await svc.billing.revenue('nova');
    expect(rev.mrr).toBeGreaterThan(0);
    expect(rev.arpu).toBeGreaterThan(0);
    expect(rev.churnRate).toBeGreaterThanOrEqual(0);
  });

  it('keeps tenant data isolated', async () => {
    const svc = createMockServices();
    const nova = await svc.subscribers.search('nova', { limit: 5 });
    expect(nova.rows.every((s) => s.tenantId === 'nova')).toBe(true);
  });

  it('runs a bulk import job to completion', async () => {
    const svc = createMockServices();
    const job = await svc.subscriptions.bulkImport('nova', 40);
    expect(job.status).toBe('running');
    await new Promise((r) => setTimeout(r, 3500));
    const done = await svc.subscriptions.bulkStatus(job.id);
    expect(done?.status).toBe('done');
    expect(done?.processed).toBe(40);
  });
});
