import { buildTenantDataset, type TenantDataset } from '@orbit/mock-data';
import { SAMPLE_TENANTS, type TenantConfig } from '@orbit/tenant';

/**
 * In-memory, per-tenant mock store mirroring real tenant isolation (§7).
 * Datasets are built lazily and memoized so the demo stays deterministic and
 * fast. A real backend swaps in behind the same service interfaces.
 */
export class MockStore {
  private tenants: Map<string, TenantConfig>;
  private datasets = new Map<string, TenantDataset>();

  constructor(tenants: TenantConfig[] = SAMPLE_TENANTS) {
    this.tenants = new Map(tenants.map((t) => [t.id, structuredClone(t)]));
  }

  listTenants(): TenantConfig[] {
    return [...this.tenants.values()];
  }

  getTenant(id: string): TenantConfig | undefined {
    return this.tenants.get(id);
  }

  addTenant(tenant: TenantConfig): void {
    this.tenants.set(tenant.id, tenant);
    this.datasets.delete(tenant.id);
  }

  dataset(tenantId: string): TenantDataset {
    let ds = this.datasets.get(tenantId);
    if (!ds) {
      const tenant = this.tenants.get(tenantId);
      if (!tenant) throw new Error(`Unknown tenant: ${tenantId}`);
      ds = buildTenantDataset(tenant);
      this.datasets.set(tenantId, ds);
    }
    return ds;
  }
}

/** Simulate network/work latency so loading states are exercised (§7). */
export function latency(ms = 150 + Math.random() * 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function paginate<T>(rows: T[], offset = 0, limit = 25) {
  return {
    rows: rows.slice(offset, offset + limit),
    total: rows.length,
    offset,
    limit,
  };
}
