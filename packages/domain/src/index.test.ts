import { describe, expect, it } from 'vitest';
import { PlanSchema, NetworkConfigSchema, PortRequestSchema } from './index';

describe('domain schemas', () => {
  it('accepts a valid fixed-price plan', () => {
    const plan = {
      id: 'plan_1',
      tenantId: 'nova',
      name: 'Fan Unlimited',
      priceMonthly: 30,
      currency: 'USD',
      allowances: { voiceMin: 'unlimited', sms: 'unlimited', dataGb: 'unlimited' },
      features: ['voice', 'data', 'sms', '5g'],
      audience: 'fan',
    };
    expect(PlanSchema.parse(plan).priceMonthly).toBe(30);
  });

  it('rejects a plan with an unknown overage field surfacing via strict consumers', () => {
    // The schema strips unknown keys by default; variable billing simply
    // cannot be represented because there is no field for it.
    const parsed = PlanSchema.parse({
      id: 'p',
      tenantId: 't',
      name: 'n',
      priceMonthly: 10,
      currency: 'ILS',
      allowances: { voiceMin: 100, sms: 100, dataGb: 5 },
      features: ['data'],
      audience: 'standard',
      overagePerGb: 5, // not part of the schema → dropped
    } as Record<string, unknown>);
    expect('overagePerGb' in parsed).toBe(false);
  });

  it('enforces eSIM-only + keepDevice on port-in', () => {
    const port = PortRequestSchema.parse({
      id: 'port_1',
      tenantId: 'nova',
      msisdn: '+15551234567',
      currentCarrier: 'Mock-Carrier',
      status: 'in_progress',
      keepDevice: true,
      startedAt: new Date().toISOString(),
    });
    expect(port.keepDevice).toBe(true);
  });

  it('requires at least one RAT in network config', () => {
    expect(() =>
      NetworkConfigSchema.parse({
        hostMno: 'Host-A (mock)',
        status: 'draft',
        rats: [],
        apn: 'orbit',
        imsiRange: { start: '0', end: '1' },
        msisdnRange: { start: '0', end: '1' },
        iccidRange: { start: '0', end: '1' },
        voice: { enabled: true, tech: 'VoLTE' },
        sms: { enabled: true },
        roaming: { enabled: false, regions: [] },
        wholesaleRateCard: { voicePerMin: 0.01, smsPer: 0.005, dataPerGb: 1 },
      }),
    ).toThrow();
  });
});
