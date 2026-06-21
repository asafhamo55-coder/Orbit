# ORBIT — MVNO-in-a-Box

White-label platform that lets a creator launch and run their own branded mobile
network (an MVNO). **UI-only, mock-data, multi-tenant, bilingual (EN/HE + RTL),
agent-first.** Built strictly to [`CLAUDE.md`](./CLAUDE.md).

> No real telecom, database, payment, SMS, KYC or accounting integrations. Every
> backend call goes through a typed service interface backed by an in-memory
> mock, so a real backend drops in later without UI changes.

## Monorepo

```
apps/
  console/   Next.js 16 — Operator Console (web → Vercel)
  fan/       Expo SDK 56 — Fan App (native + Expo Web → Vercel)
packages/
  domain/    TS types + Zod schemas (eSIM-only, fixed-price-by-design)
  services/  service interfaces + in-memory mock implementations
  mock-data/ deterministic, seeded per-tenant datasets
  agents/    single agent runtime + SimulatedProvider (default) + VercelAI (off)
  i18n/      shared en/he catalogs + direction helpers
  tenant/    TenantConfig + feature flags + sample tenants (nova, kochav)
  tokens/    design tokens → CSS vars (web) + theme object (native)
  config/    shared tsconfig
```

`domain`, `services`, `mock-data`, `agents`, `i18n`, `tenant`, `tokens` are
platform-agnostic and consumed by both apps.

## Develop

```bash
pnpm install
pnpm dev                       # run all (Turborepo)

pnpm --filter @orbit/console dev    # Operator Console → http://localhost:3000
pnpm --filter @orbit/fan web        # Fan App (Expo Web)

pnpm -r test                   # unit tests (domain, services, agents, …)
pnpm -r typecheck
```

The repo uses a hoisted node-linker (`.npmrc`) so Metro/Expo resolve transitive
deps in the pnpm workspace.

## Build / deploy

- **Console → Vercel:** set the project root to `apps/console`. Path-based tenant
  routing (`/t/[slug]`) keeps it a single deploy.
- **Fan App → Vercel (browser preview):** `pnpm --filter @orbit/fan build`
  produces a static web export in `apps/fan/dist`.

## Sample tenants

- **`nova`** — NOVA Mobile, US pop superstar, English default, USD, magenta brand.
- **`kochav`** — כוכב מובייל, Israeli collective, Hebrew default (RTL), ILS, gold.

Switch tenant or language live in either app to see the whole UI re-skin and
flip direction with no reload.

## Configuration flags

- `ORBIT_AGENT_PROVIDER=simulated|llm` (default `simulated`)
- `ORBIT_PERSIST=off|local` (default `off`)
- `ORBIT_SERVICES=mock|real` (default `mock`)

LLM credentials are only read when the provider is explicitly `llm`; none are
committed.
