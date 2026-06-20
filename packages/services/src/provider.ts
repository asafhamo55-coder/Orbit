import type { OrbitServices } from './interfaces';
import { createMockServices } from './mock/services';
import { MockStore } from './mock/store';

/**
 * A single seam that selects mock vs (future) real implementations.
 * Default is mock; a real backend later registers behind the same interfaces
 * and the UI does not change (§7).
 */
export type ServiceMode = 'mock' | 'real';

export function resolveServiceMode(env: Record<string, string | undefined> = {}): ServiceMode {
  return env.ORBIT_SERVICES === 'real' ? 'real' : 'mock';
}

let singleton: OrbitServices | undefined;

/** Get the active services. Memoized so the mock store persists in a session. */
export function getServices(): OrbitServices {
  if (!singleton) singleton = createMockServices(new MockStore());
  return singleton;
}

/** Test/SSR helper to inject a fresh service set. */
export function setServices(services: OrbitServices): void {
  singleton = services;
}
