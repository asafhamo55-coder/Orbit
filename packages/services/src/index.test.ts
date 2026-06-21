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

  it('verifies a 6-digit OTP and rejects a bad one (mock auth)', async () => {
    const svc = createMockServices();
    const challenge = await svc.auth.startSignup({ channel: 'sms', destination: '+15551234567' });
    expect(challenge.status).toBe('sent');
    expect((await svc.auth.verifyOtp(challenge.id, '123456')).ok).toBe(true);
    expect((await svc.auth.verifyOtp(challenge.id, 'abc')).ok).toBe(false);
  });

  it('checkout amount is always the flat plan price (no metering)', async () => {
    const svc = createMockServices();
    const plans = await svc.catalog.plans('nova');
    const plan = plans[0]!;
    const session = await svc.checkout.createSession('nova', plan.id);
    expect(session.amount).toBe(plan.priceMonthly);
    const order = await svc.checkout.confirm(session.id, 'pm_mock');
    expect(order.status).toBe('provisioning');
    expect(order.amount).toBe(plan.priceMonthly);
  });

  it('issues a standards-shaped eSIM activation code (LPA)', async () => {
    const svc = createMockServices();
    const qr = await svc.activation.issueEsim('nova');
    expect(qr.lpaString.startsWith('LPA:1$')).toBe(true);
    expect(qr.lpaString).toContain(qr.matchingId);
  });

  it('broadcasts a notification to the tenant inbox', async () => {
    const svc = createMockServices();
    const before = (await svc.notifications.list('nova')).length;
    await svc.notifications.broadcast('nova', {
      kind: 'announcement',
      title: 'Drop incoming',
      body: 'Tonight at 8.',
    });
    const after = await svc.notifications.list('nova');
    expect(after.length).toBe(before + 1);
    expect(after[0]?.title).toBe('Drop incoming');
  });

  it('returns daily usage history for graphs', async () => {
    const svc = createMockServices();
    const hist = await svc.subscribers.usageHistory('nova', 'nova_sub_0', 14);
    expect(hist).toHaveLength(14);
    expect(hist[0]).toHaveProperty('dataGb');
  });
});
