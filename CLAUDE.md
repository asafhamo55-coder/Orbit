# ORBIT — MVNO-in-a-Box Platform · Build Specification

> **Hand this file to Claude Code as the source of truth.** Drop it in the repo root as `CLAUDE.md` (or keep it as `ORBIT_BUILD_SPEC.md` and reference it). Build strictly to this spec. When something is unspecified, prefer the simplest enterprise-grade choice consistent with the constraints in §2 and ask before introducing any real backend dependency.

---

## 0. How to use this document

- This is a **UI-only, mock-data** build. No real telecom, database, payment, SMS, or accounting integrations (see §2).
- Two product surfaces share one platform core: an **Operator Console** (web) and a **Fan App** (native). See §4–§5.
- Build in the **phased order** in §13. Each phase has acceptance criteria. Do not jump ahead.
- Everything is **multi-tenant** and **bilingual (English / Hebrew, with full RTL)** from the first commit. These are not later features.
- The theme is **AI-agent-first**: wherever a human would do repetitive work, there is an agent. See §9.

---

## 1. Vision

ORBIT is a white-label platform that lets a celebrity, creator, or artist collective launch their own branded mobile network (an MVNO) and run it as a self-service business. Each **tenant** is one celebrity MVNO; tenants can be based in Israel, the US, or anywhere. The platform has two faces:

1. **Operator Console** — the back office that creates and runs MVNOs: connect to a (mocked) host network, define the service catalog, manage subscriptions and subscribers, onboard users in bulk, view billing/accounting, and run fan-engagement campaigns. Minimal expert touch — agents do the heavy lifting.
2. **Fan App** — the most modern member experience possible: activate an eSIM, manage your plan, and unlock things only this artist can give — discounted/early concert tickets, member-only shows, unreleased songs to preview and give feedback on, drops, tiers, and a conversational AI concierge.

The product the company sells is **speed and self-service**: spinning up a new tenant network, adding subscriptions, onboarding a bulk of users, or launching a fan campaign should each take minutes, mostly driven by agents.

---

## 1A. Audience, positioning & the parent-trust path (PRODUCT NORTH STAR)

The primary end-user is **Gen Z**. This single fact drives major product decisions — read this before building any Fan App screen.

### eSIM-only
The MVNO is **eSIM-only**. There is **no physical SIM** anywhere in the product — no pSIM type, no mail-a-SIM flow, no retail. Activation is fully digital, over-the-air, in minutes, inside the app. This matches Gen Z's expectation of instant, store-free onboarding and keeps cost/friction near zero. (eSIM still has an ICCID/EID for identity in the mocked data; just never a physical card.)

### What Gen Z actually values (design to these)
- **Instant & frictionless.** No stores, no phone calls, no paperwork. Self-service everything; if a step needs a human, it failed. eSIM activates in minutes, and **you can bring your existing number over seamlessly** (see portability below).
- **Authenticity & transparency.** No hidden fees, no fine print, no "gotcha" bills. **Fixed, flat, all-inclusive pricing** — one simple price per plan, shown plainly. They distrust corporate polish; they trust realness.
- **Creator-led belonging.** They join because of the artist and the community, not the carrier. Identity, status, and "being on the inside" matter more than minutes and gigs.
- **Experiences & exclusivity > commodities.** Drops, presales, member-only shows, unreleased content, tiers, FOMO. The plan is the ticket to a club.
- **Value + money-consciousness.** Price-sensitive and budget-aware. They respond to clear savings and to tools that help them manage money (see Beast Mobile's financial-literacy angle below).
- **Mobile-native, fast, gamified.** The phone *is* their identity. Points, streaks, levels, and visible progress keep them engaged.
- **Values & privacy.** Social good, sustainability, and respect for their data (especially as minors) build trust.

### The two-audience funnel — the kid wants in, the parent must say yes
Most Gen Z users (especially under 18, and many 18–24 on family plans) **do not pay their own phone bill — a parent does.** This is the single biggest conversion risk (it's the openly-discussed weakness of a creator MVNO). So ORBIT is sold to **two audiences at once**:
- **The teen (initiator/desire):** discovers via the creator, wants the perks, identity, and community. Emotional pull.
- **The parent (approver/payer):** must gain confidence fast. Rational reassurance.

The Fan App must make the **hand-off from teen to parent effortless and confidence-building.** Build an explicit **"Bring a parent" / family-setup path** (see §11).

### The parent-trust path (build this as a first-class flow, not an afterthought)
A parent decides yes when these worries are answered, in roughly this order:
1. **"Is this a real carrier or a fan gimmick?"** → Show it runs on a **real Tier-1 network with full 5G coverage** (coverage map, "powered by" reassurance). Looks and works like a serious carrier.
2. **"Is my kid safe?"** → **Family safety features:** find-my-family/location share (mock), emergency calling always on, content/spend controls, screen-time awareness. eSIM can't be physically lost/stolen-swapped like a card.
3. **"Will I get surprise bills?"** → **Transparent flat pricing, hard spend caps, no contracts, no overage shock.** Parent sees and controls everything.
4. **"Is it easy and low-risk to switch?"** → **Keep your number (port-in), keep your phone, eSIM in minutes, cancel anytime, money-back trial.** No store, no commitment.
5. **"Can I trust them with my kid's data?"** → **Privacy-by-design for minors, clear consent, real support.**
6. **The upsell that wins parents:** *your kid gets the perks they're begging for, you save money vs your current carrier, AND you get more visibility and control than you have today* — plus an optional **financial-literacy/budgeting layer** that teaches responsibility (a feature parents actively want).

### Reference benchmark — MrBeast's "Beast Mobile"
The closest real-world analog, useful as a north star and a contrast:
- **Model:** classic MVNO leasing from a Tier-1 (T-Mobile/Verizon/AT&T), Mint-Mobile playbook — **aggressive low pricing + creator marketing**, near-zero CAC against a 400M+ audience; even 1–5% conversion ≈ 4–20M subscribers.
- **Audience:** explicitly **Gen Z / younger millennials** — the demographic big carriers fail to engage.
- **Notable twist:** bundling **fintech / financial-literacy tools** aimed at the young fanbase (carrier as a gateway to financial education), plus expected **gamification and exclusive content** for retention.
- **The known gap:** much of that audience **doesn't pay their own bill** — exactly the parent-trust problem above.
- **How ORBIT differentiates:** Beast Mobile competes mainly on **price**; ORBIT competes one level up on the **perks-and-fandom engine, the family-trust experience, and the financial-literacy/parent-control layer** — and ORBIT is multi-tenant, so *any* artist gets this, not just one mega-creator. Treat Beast Mobile's price discipline and financial-literacy idea as things to match; treat the perks engine, the parent-trust path, and self-serve multi-tenancy as where we win.

---

## 2. Hard constraints & non-goals (read carefully)

**MUST**
- Build **UI only**. All data comes from an in-memory **mock layer** behind typed service interfaces (§7). No persistence layer beyond in-memory state (optional `localStorage` demo-persistence behind a single flag, default off).
- **No real integrations** of any kind: no database, object storage, telecom core/HSS/OCS, SMS/SMSC, payment gateway, KYC vendor, or accounting system. Where such a system would be called, call a mock service that returns realistic, deterministic data.
- Web (Operator Console) **deploys to Vercel**. Native (Fan App) is a real **Expo / React Native** app that also **exports to web (Expo Web) for a Vercel-hosted browser preview** used in demos/presentations.
- **eSIM-only.** No physical SIM type, flow, or screen anywhere (see §1A). All activation is over-the-air in-app.
- **Fixed-price model.** Every plan is a **single flat, all-inclusive monthly price** — no overage charges, no variable billing, no hidden fees, no contracts. Pricing is always shown as one clear number. The catalog and UI must make variable/metered billing impossible to express.
- **Seamless number portability (port-in).** Bringing an existing number from another carrier is a **first-class, frictionless flow** — keep your number, keep your phone, done in-app in a few taps with a simulated port that completes quickly. Treated as core, not an edge case.
- **Full mobile capabilities, including travel abroad.** Consumers get the complete experience — voice, SMS, 5G data, and **international roaming / fixed-price travel packages** so their phone works abroad with no surprise bills. Travel passes are eSIM, activated in-app.
- **Multi-tenant** architecture from day one: adding a tenant is a config record + seed data, never a code change or deploy.
- **Bilingual EN/HE with correct RTL** everywhere, instantly switchable.
- **Agent-first**: every console workflow and key fan flow has an agent affordance (§9).
- **Enterprise-grade, current** libraries only (§3). No abandoned, hobbyist, or non-scalable dependencies.

**MUST NOT**
- Do not wire any secret, API key, or third-party credential into the app for the demo. The LLM provider path exists but is **off by default** and reads from env only when explicitly enabled (§9).
- Do not hardcode tenant-specific values in components. Resolve everything from tenant config + i18n.
- Do not introduce a real telecom or billing SDK "to be realistic." Mock it.

**Out of scope for now** (architect for them, don't build them): real network provisioning, real charging/billing, payments, KYC, push delivery, auth/identity provider, server-side persistence.

---

## 3. Technology stack (current as of mid-2026 — pin latest stable at scaffold time)

**Monorepo**
- **pnpm** workspaces + **Turborepo** (task graph, caching).
- **TypeScript** (strict). **Zod** for all schema/runtime validation. **ESLint + Prettier**. **Vitest** for unit tests.

**Operator Console (web)**
- **Next.js 16** (App Router, React Server Components, Turbopack, React Compiler) on **React 19**.
- **Tailwind CSS v4** + **shadcn/ui** (Radix primitives). **lucide-react** icons. **Framer Motion** for motion.
- **TanStack Query** (data fetching/cache — wired against mock services now, real APIs later). **Zustand** for light client state. **next-intl** for i18n + locale routing + RTL.
- **Recharts** (or Tremor) for dashboards.

**Fan App (native)**
- **Expo SDK 56** (React Native 0.85, React 19.2, New Architecture) + **Expo Router** (file-based routing) + **Expo UI** universal components where helpful.
- **NativeWind v4** (Tailwind for RN — shared token vocabulary with the web app). **react-native-reanimated** + **gesture-handler** for motion. **expo-localization** + an i18n lib (e.g. `i18next`/`react-i18next` or `lingui`) sharing the same message catalogs as web. **I18nManager** for RTL.
- Targets iOS + Android; **Expo Web export** for the Vercel browser preview.

**AI / agents**
- **Vercel AI SDK** (latest) as the agent/LLM runtime abstraction, behind our own provider interface (§9). Default provider is **simulated**; real LLM provider (enterprise: Anthropic / Azure OpenAI / Bedrock via env) is ready but disabled by default.

> At scaffold time, run the package manager to resolve and pin the **latest stable** of each. The versions above are the known-current majors; verify and lock exact versions in `package.json`. Do not downgrade to older majors.

---

## 4. Monorepo structure

```
orbit/
├─ apps/
│  ├─ console/                 # Next.js 16 — Operator Console (web, → Vercel)
│  └─ fan/                     # Expo SDK 56 — Fan App (native + Expo Web → Vercel)
├─ packages/
│  ├─ domain/                  # platform-agnostic TS domain model + Zod schemas (§8)
│  ├─ services/                # service INTERFACES + mock implementations (§7)
│  ├─ mock-data/               # deterministic seed data, faker-driven, per tenant
│  ├─ agents/                  # agent runtime, registry, skills, providers (§9)
│  ├─ i18n/                    # message catalogs (en, he), locale + dir helpers (§6)
│  ├─ tenant/                  # tenant config model, resolver, sample tenants (§5)
│  ├─ tokens/                  # design tokens (color/space/type/radius/motion) (§12)
│  └─ config/                  # shared tsconfig, eslint, tailwind preset
├─ turbo.json
├─ pnpm-workspace.yaml
└─ CLAUDE.md                   # this file
```

**Sharing rule:** `domain`, `services`, `mock-data`, `agents`, `i18n`, `tenant`, `tokens` are **platform-agnostic** (no DOM, no RN imports) and consumed by both apps. UI components are per-app but both consume `tokens` so brand/theme stays consistent. Never import a web-only or RN-only module into a shared package.

---

## 5. Multi-tenancy model

A **tenant = one celebrity MVNO = a config record + seed data.** No tenant-specific code.

**`Tenant` config shape** (in `packages/tenant`):
```ts
interface TenantConfig {
  id: string;                       // 'nova', 'kochav'
  slug: string;                     // subdomain/path key
  displayName: string;              // "NOVA Mobile"
  country: string;                  // ISO-3166: 'US', 'IL'
  defaultLocale: 'en' | 'he';
  supportedLocales: ('en' | 'he')[];
  currency: string;                 // 'USD', 'ILS'
  brand: BrandTokens;               // colors, logo, font, gradient (overrides §12 defaults)
  features: FeatureFlags;           // which modules/perks are enabled
  artist: { name: string; tagline: string; vibe: string };
  network: NetworkConfig;           // §8 — mocked host/RAT/number ranges
  planCatalogId: string;
}
```

**Resolution:** Console resolves tenant by subdomain or `/t/[slug]` path (use path-based for the demo to keep one Vercel deploy). Fan App resolves tenant from a launch/build profile or an in-app tenant picker (demo convenience). A `TenantProvider` exposes the active tenant + brand tokens + feature flags via context.

**Theming:** brand tokens flow into CSS variables (web) and a theme object (native). Switching tenant re-skins the entire UI with zero rebuild.

**Ship two sample tenants** to prove the model:
1. **`nova`** — *NOVA Mobile*, US pop superstar, `defaultLocale: 'en'`, USD, electric-magenta brand.
2. **`kochav`** — *כוכב מובייל / Kochav Mobile*, Israeli artist collective, `defaultLocale: 'he'` (**RTL by default**), ILS, gold/violet brand.

The existence of `kochav` forces correct RTL + Hebrew + currency/locale handling from the start.

---

## 6. Internationalization & RTL

- Two locales now: **`en`** and **`he`**. Architect the catalog so a third locale is just another file.
- **Single source of message catalogs** in `packages/i18n` (e.g. `en.json`, `he.json`), consumed by both `next-intl` (web) and the RN i18n lib (fan). Namespaced by feature (`console.tenants.*`, `fan.perks.*`, `agents.*`).
- **No hardcoded strings** in any component. Every visible string is a catalog key. Lint/CI check for raw string literals in JSX where feasible.
- **RTL correctness is mandatory**:
  - Web: set `dir` on `<html>` from the active locale; use **logical CSS properties** (`margin-inline-start`, `padding-inline-end`, `inset-inline`, etc.) and Tailwind logical utilities — never left/right hardcoding.
  - Native: drive `I18nManager.isRTL`; use `start`/`end` instead of `left`/`right`; mirror icons/chevrons.
- **Instant language switch** control in both apps; flipping `en`↔`he` flips direction live without reload.
- Format numbers, currency, and dates with `Intl` per locale (USD for `nova`, ILS for `kochav`).

---

## 7. Mock data & the service seam (the swap-later contract)

The entire app talks to **service interfaces**, never to data directly. Today they're backed by in-memory mocks; later the same interfaces get real implementations and the UI doesn't change.

```ts
// packages/services — interfaces
interface TenantService   { list(): Promise<TenantConfig[]>; create(input): Promise<TenantConfig>; ... }
interface CatalogService  { plans(tenantId): Promise<Plan[]>; upsertPlan(...): Promise<Plan>; ... }
interface SubscriptionService { list(tenantId, q): Promise<Subscription[]>; add(...); bulkImport(rows): Promise<BulkJob>; ... }
interface PortabilityService { startPort(input: PortRequest): Promise<PortRequest>; status(id): Promise<PortRequest>; checkEligibility(msisdn): Promise<{ eligible:boolean; currentCarrier:string }>; }   // seamless number port-in (mock, completes fast)
interface SubscriberService { get(id); usage(id); search(q); ... }
interface BillingService  { invoices(tenantId); revenue(tenantId, range); settlement(tenantId); ... }
interface NetworkService  { config(tenantId); updateConfig(...); testConnection(): Promise<MockHealth>; ... }
interface PerksService    { list(tenantId); createCampaign(...); allocateTickets(...); ... }
interface AnalyticsService{ kpis(tenantId, range); arpu(...); churn(...); ... }
```

**Mock implementation rules** (`packages/services/mock`, data from `packages/mock-data`):
- Deterministic, seeded (faker with fixed seed) so demos are stable. Realistic volumes (e.g. tens of thousands of subscribers, paginated).
- Simulate latency (~150–500ms) and occasional async jobs (bulk import, provisioning) with progress states.
- Per-tenant data isolation in the mock store (a `Map<tenantId, …>`), mirroring real tenant isolation.
- A single `ServiceProvider` selects mock vs (future) real impls via env. Default: mock.

---

## 8. Domain model (telecom + fan)

Define these in `packages/domain` as TS types **and** Zod schemas. This is the shared language of the whole system.

**Network / MVNO setup** (what an operator configures — initial setup, all mocked):
```ts
interface NetworkConfig {
  hostMno: string;                 // e.g. "Host-A (mock)"
  status: 'draft' | 'connected' | 'degraded';   // mock health
  rats: ('4G' | '5G')[];           // radio access tech offered
  apn: string;
  imsiRange: { start: string; end: string };     // mock number ranges
  msisdnRange: { start: string; end: string };
  iccidRange: { start: string; end: string };
  voice: { enabled: boolean; tech: 'VoLTE' | 'host-carried' };
  sms: { enabled: boolean };
  roaming: { enabled: boolean; regions: string[] };
  wholesaleRateCard: { voicePerMin: number; smsPer: number; dataPerGb: number };
}
```
> The console must expose this as a guided, agent-assisted **initial network setup** flow AND an **ongoing** edit surface (add roaming region, change rate card, toggle 5G, etc.). All changes are mock-validated with a simulated "connection test."

**Service / catalog**
```ts
type ServiceType = 'voice' | 'data' | 'sms' | 'roaming' | '5g' | 'zero_rated' | 'perk';
interface Plan {
  id; tenantId; name; priceMonthly; currency;
  allowances: { voiceMin: number|'unlimited'; sms: number|'unlimited'; dataGb: number|'unlimited' };
  features: ServiceType[];
  zeroRated?: string[];            // e.g. ["artist-streaming"] — doesn't count against data
  perkBundleId?: string;
  audience: 'standard' | 'fan' | 'vip' | 'family';   // 'family' = multi-line, parent-owned
  // FIXED PRICE: priceMonthly is the single, flat, all-inclusive charge. No overage/metered/variable fields exist by design.
}
```

**Number portability** (seamless port-in — bring your number from another carrier):
```ts
interface PortRequest {
  id; tenantId; subscriberId?;
  msisdn: string;                  // the number being brought over
  currentCarrier: string;
  status: 'eligibility'|'submitted'|'in_progress'|'completed'|'rejected';
  keepDevice: boolean;             // always true — eSIM, keep your phone
  startedAt; completedAt?;
}
```

**International travel** (full capabilities abroad — fixed-price eSIM passes):
```ts
interface TravelPass {
  id; tenantId; name;
  scope: { type:'country'|'region'|'global'; codes:string[] };  // e.g. region 'EU'
  duration: 'day'|'week'|'month';
  dataGb: number|'unlimited';
  price: number; currency;         // fixed price — no surprise roaming charges
  includes: ('data'|'voice'|'sms')[];
}
interface ActiveTravelPass { passId; subscriberId; activatedAt; expiresAt; country; }
```

**Subscription / subscriber / SIM**
```ts
interface Subscription { id; tenantId; planId; subscriberId; status:'active'|'suspended'|'pending'|'porting'; sim: SimRef; startedAt; lineType?:'primary'|'child'; parentOwnerId?:string; spendCap?:number; portIn?:{ msisdn:string; status:'pending'|'done' }; }
interface SimRef { type:'esim'; iccid; eid; activation:'pending'|'activated'; }   // eSIM-only — no physical SIM
interface Subscriber { id; tenantId; name; msisdn; tier:'listener'|'regular'|'superfan'|'inner_circle'; points:number; locale; usage: UsageSnapshot; }
interface UsageSnapshot { dataGbUsed; voiceMinUsed; smsUsed; period; }
interface BulkJob { id; tenantId; total; processed; status:'queued'|'running'|'done'|'failed'; }
```

**Billing / accounting** (views only, mocked)
```ts
interface Invoice { id; tenantId; subscriberId; amount; currency; period; status:'paid'|'due'|'overdue'; }
interface RevenueSnapshot { mrr; arpu; activeSubs; churnRate; settlementToHost; }
```

**Fan engagement / perks**
```ts
type PerkType = 'ticket_presale'|'ticket_discount'|'member_show'|'drop'|'exclusive_content'|'voice_drop'|'geo_unlock'|'charity_roundup';
interface Perk { id; tenantId; type:PerkType; title; description; tierRequired; window?; inventory?; }
interface Campaign { id; tenantId; name; perks: string[]; audience; schedule; status; }
interface ExclusiveContent { id; tenantId; kind:'unreleased_track'|'bts_video'|'early_listen'; title; canFeedback:boolean; }
interface FanFeedback { id; contentId; subscriberId; rating; note; }
interface Ticket { id; tenantId; eventName; venue; date; price; memberPrice; allocation; }
```

**Agents**
```ts
interface AgentRun { id; agentKey; tenantId?; status:'idle'|'thinking'|'awaiting_approval'|'done'|'error'; steps: AgentStep[]; }
interface AgentStep { kind:'thought'|'tool_call'|'tool_result'|'message'|'approval'; payload; ts; }
```

---

## 9. AI agent mesh (hybrid: simulated now, real-LLM-ready)

The defining theme. Build a **single agent runtime** in `packages/agents` used by both apps.

**Architecture**
- `AgentRuntime` exposes `run(agentKey, input, ctx)` returning a streamed `AgentRun` (steps stream into the UI).
- **Provider interface** with two implementations, selected by env (`ORBIT_AGENT_PROVIDER`, default `simulated`):
  - `SimulatedProvider` — deterministic, scripted, **zero external dependencies**. Produces realistic streamed thoughts/tool-calls/results from canned flows per agent. This is the default and what ships in the demo.
  - `VercelAIProvider` — wraps the **Vercel AI SDK** against an enterprise LLM (Anthropic / Azure OpenAI / Bedrock) read from env. Present in code, **off by default**, no keys committed. Same `run()` contract so the UI is identical.
- **Skill/tool registry**: agents call our **mock services** (§7) as their tools (e.g. `createTenant`, `bulkProvision`, `suggestPlanPricing`, `launchCampaign`, `explainInvoice`, `bookTicket`). Tools are typed and validated with Zod. Real or simulated, the tool surface is the same.
- **UI patterns** (build all three):
  1. **Inline copilot** — a dockable assistant on every console screen, context-aware of the current tenant/screen.
  2. **Autonomous workflow runs** — an agent executes a multi-step job (e.g. "onboard this bulk of 5,000 users") with a visible step timeline and progress.
  3. **Approval gates** — destructive/important steps pause for human approve/reject (`awaiting_approval`), reinforcing "self-service with minimal expert touch" without losing control.

**Agents to implement** (each = a definition + simulated script + tool set):

*Operator Console*
- **Tenant-Onboarding Agent** — turns a short brief ("Israeli pop duo, Hebrew, 3 plans") into a fully configured tenant: brand, locale, network config, starter catalog.
- **Network-Config Agent** — translates intent ("add EU roaming, enable 5G, raise data cap") into validated `NetworkConfig` changes with a mock connection test.
- **Provisioning / Bulk Agent** — ingests a (mock) CSV/range and runs a bulk subscription job with live progress.
- **Pricing / Catalog Agent** — proposes plans and perk bundles from goals ("a VIP tier under ₪99 with presale + zero-rated streaming").
- **Billing / Accounting Agent** — answers ask-your-finances questions, explains invoices, flags anomalies, summarizes settlement.
- **Care Agent** — drafts/handles subscriber support cases.
- **Campaign / Perks Agent** — designs and schedules a fan campaign (drop + presale + member show) end to end.
- **Analytics Agent** — natural-language querying of KPIs (ARPU, churn, usage) with generated charts.

*Fan App*
- **Fan Concierge Agent** — conversational: change plan, explain usage/bill, recommend & "book" perks/tickets, surface unreleased content to preview, capture feedback — the self-service front door.

---

## 10. Operator Console — feature & screen spec

Layout: persistent left nav (collapsible, RTL-aware), top bar with **tenant switcher**, **language switch**, and **global copilot** toggle. All screens tenant-scoped.

**Screens / modules**
1. **Dashboard** — tenant health: active subs, MRR, ARPU, churn, network status, recent agent runs. Charts + KPI cards.
2. **Tenants** (platform-level, above tenant scope) — list of all MVNO tenants; **Create Tenant** wizard driven by the Tenant-Onboarding Agent (brief → review → launch). Edit branding, locale, features, suspend.
3. **Network** — the MVNO setup (§8 `NetworkConfig`): guided **initial setup** + **ongoing edit**; host selection, RATs, APN, number ranges, voice/SMS/roaming, wholesale rate card; mock "test connection" + health. Network-Config Agent assists.
4. **Catalog** — plans & bundles CRUD across service types (voice/data/SMS/5G/roaming/zero-rated/perk); audience tiers (standard/fan/VIP/family). **Fixed-price only:** each plan is one flat all-inclusive monthly price — the editor cannot express overage/metered/variable charges. Pricing Agent assists.
5. **Subscriptions** — list/search/filter; add single subscription; **bulk onboarding** (upload/range → Provisioning Agent job with progress); **seamless number port-in** management (eligibility → in-progress → completed, via PortabilityService); lifecycle actions (activate/suspend/port); **eSIM** activation state (mock) — no physical SIM.
6. **Subscribers** — subscriber-360: profile, plan, usage, tier/points, support history.
7. **Billing & Accounting** — invoices, revenue (MRR/ARPU), settlement-to-host, dunning view. Read-only dashboards; Billing Agent for Q&A. (No real payments.)
8. **Engagement / Perks** — manage perks, campaigns, ticket allocations, exclusive content; schedule drops and member-only shows; Campaign Agent builds these.
9. **Analytics** — KPI explorer + Analytics Agent (ask-your-data → charts).
10. **Settings** — tenant branding/theme editor (live preview), locale defaults, feature flags, team (mock), agent provider toggle (simulated/LLM).

**Cross-cutting:** every list has empty/loading/error states; every mutation is optimistic via TanStack Query against mock services; every module exposes its relevant agent.

---

## 11. Fan App — feature & screen spec (Expo / native)

The most modern fan experience, designed for **Gen Z** with an explicit **parent-trust path** (see §1A). Tab-based (Expo Router), fully themed per tenant, EN/HE + RTL, motion-rich, gamified, with the Concierge always a tap away. **eSIM-only.**

**Tabs / screens**
1. **Home** — animated **member card** (network name, tier, points/streak, signal motif), live perks teasers, "what's new" (drops, shows), quick actions. Wow-factor screen, gamified.
2. **Plan & Usage** — current plan, data/voice/SMS usage rings, balance, **self-serve upgrade/change** (Concierge can do it conversationally), zero-rated artist content highlighted, **flat transparent pricing with a visible spend cap** (no overage shock).
3. **Perks** — the hub: **presale + discounted tickets**, **member-only concerts**, drops, geo-unlocks, charity round-up. Tier-gated items show how to level up.
4. **Exclusive** — unreleased tracks / early listens / BTS; **preview + give feedback** (rating + note) on unreleased songs. Inner-circle gating.
5. **Tickets / Shows** — upcoming events with member pricing; "reserve" flow (mock); wallet of reserved tickets.
6. **Community** — fan-only feed/spaces (mock), VIP moments from the artist (message/voice drop).
7. **Concierge** — the **Fan Concierge Agent** chat: support, plan changes, perk recommendations, ticket booking, content discovery.
8. **Onboarding flow (eSIM-only, two-audience)** — discover/join → choose plan (one **fixed flat price**, shown clearly) → **Bring your number?** a seamless **port-in** step: enter your current number, mock eligibility check shows your current carrier, confirm, and the port completes quickly (keep your number, keep your phone) — or pick a new number → **"Bring a parent" hand-off** for under-18 / family-pay (share an invite that opens family setup) → (mock) KYC + parental consent → **eSIM activation** animation (over-the-air, minutes) → tier welcome. First-run only.
9. **Family & Safety** *(the parent-trust surface — first-class, not hidden)* — **family plan** (parent as account owner, kids as lines), **parent dashboard** with usage visibility, **hard spend caps & controls**, **find-my-family / location share (mock)**, always-on emergency calling note, content controls, and trust signals (**"powered by a Tier-1 network · full 5G," coverage map, privacy-for-minors, no contract, cancel anytime, money-back trial**). The teen's "Bring a parent" invite opens directly into this family setup (no separate marketing page).
10. **Money** *(financial-literacy layer — wins parents, fits Gen Z)* — simple budgeting/spend view, savings-vs-old-carrier framing, optional financial-literacy nudges (mirrors the Beast Mobile angle; all mock).
11. **Travel** *(full mobile capabilities abroad)* — international **travel/roaming packages**: pick a country/region, buy a fixed-price day/week/data pass, activate while abroad (eSIM, no extra SIM), see coverage and what's included. Concierge can buy/activate a pass conversationally. Always-on transparency: a clear "you're abroad — here's your active pass / cost" banner so there's never a surprise roaming bill.
12. **Feed & Live** *(the social engagement layer — see "Social layer" below)* — vertical short-video **For-You feed** of artist + member content, **Stories** for time-boxed drops, **Live** (concert streams, Q&A, live drops), reactions/comments/polls, **fan challenges**, top-fan **leaderboards**, and share/invite loops.
13. **Profile** — tier/points/streak, settings, language switch, (mock) billing/payment method.

**Social layer (replicate what young people love — tied to the artist, not a generic social network).** Build these patterns, scoped so they drive daily engagement around *this* network:
- **Short-form vertical video For-You feed** (artist clips, BTS, member UGC) with swipe navigation.
- **Stories / ephemeral 24h drops** for FOMO-driven perks and announcements.
- **Live** — concert livestreams, artist Q&As, and live drops with real-time reactions.
- **React / remix / duet-style responses** to artist content (member UGC), with moderation.
- **Streaks + daily check-in rewards** (Snapchat-style) that grant points/tier progress — the daily-open hook.
- **Top-fan leaderboards + badges** (status & social proof, tied to tiers).
- **Challenges / trends** the artist launches; **share-to-socials + invite-a-friend referral loops** for virality.
- **Fan-only group chats / DMs** (safe, moderated; minor-safety aware).
> **Scope discipline:** these are engagement hooks for the network, not an attempt to out-build TikTok. Every social feature must tie back to perks, tiers, or the artist relationship. UGC + minors demands moderation and safety controls from day one (mock now, but designed in).

**Catalog note for the Operator Console (§10.4):** add **family/multi-line plans** + **parent-owner** relationships, and **international travel passes** (fixed-price country/region/data passes) to the plan model so the console can offer and manage them.

**Native quality bar:** smooth Reanimated transitions, haptics on key actions, skeleton loaders, gesture-friendly, RTL-mirrored, gamified micro-interactions, Expo UI components where they elevate native feel.

---

## 12. Design system & brand

- **One color system, aligned across everything.** A **single source of truth** in `packages/tokens` defines the palette and compiles to CSS variables (Console/web) **and** a theme object (Fan/native). The Operator Console, the Fan App, the app icon, splash, and all marketing surfaces draw from the *same* tokens — colors must be pixel-identical across apps. Per-tenant brands override the same token keys, so alignment holds for every tenant.
- **App icon / brand mark (ORBIT):** a simple, clean, eye-catching orbit mark — a luminous core (the star) with an orbital ring and a single orbiting dot (the fan), in the signal gradient on the void background. Ships as `apps/*/assets` (iOS/Android/Expo icon + adaptive icon + web favicon) and a standalone SVG. Per-tenant builds swap the mark's color to the tenant brand while keeping the form.
- **Base aesthetic (default/ORBIT brand):** premium, dark, "signal-meets-stage." Tokens in `packages/tokens`:
  - Colors: void `#0B0614`, panel `#140C26`, magenta `#FF2E97`, cyan `#18E0FF`, violet `#7B3FF2`, gold `#F5C451`, ivory `#F2ECFF`, muted `#9A8CB8`; signature gradient magenta→violet→cyan.
  - Type: display **Bricolage Grotesque**, mono **Space Mono** (telecom/data labels), body **Inter**. (Native: bundle equivalents.)
  - Radius, spacing scale, elevation, motion durations/easings as tokens.
- **Per-tenant brand** overrides these tokens (e.g. `kochav` = gold/violet). Tokens compile to CSS variables (web) and a theme object (native) so one source drives both.
- Signature motif: animated **signal bars / audio waveform** (reused across splash, member card, loaders).
- Accessibility: WCAG AA contrast, focus states, reduced-motion support, dynamic type on native.

---

## 13. Build order (phased — follow exactly; each phase has acceptance criteria)

**Phase 0 — Scaffold**
Monorepo (pnpm + Turborepo), both apps, shared packages, lint/format/test, CI-ready, tokens wired into both apps.
✅ *Accept:* `pnpm dev` runs Console (Next 16) and Fan (Expo) ; both render a themed "hello" with working EN/HE + RTL toggle.

**Phase 1 — Platform foundation**
`domain` types+Zod, `services` interfaces + seeded mocks, `tenant` config + 2 sample tenants, `i18n` catalogs, `agents` runtime with `SimulatedProvider` + registry, `TenantProvider`/`ThemeProvider`.
✅ *Accept:* switching tenant re-skins both apps; switching locale flips language+direction live; a trivial agent run streams steps in a test screen; all data flows through mock services.

**Phase 2 — Operator Console foundation + flagship**
App shell (nav, tenant switcher, language switch, docked copilot). Build **Dashboard**, **Tenants list + Create-Tenant wizard (Tenant-Onboarding Agent)**, and **Network setup (Network-Config Agent)**.
✅ *Accept:* can create a new tenant via the agent wizard (mock) and it appears, themed, switchable; network config edits validate + mock-test.

**Phase 3 — Fan App foundation + flagship**
Tab shell, theming, onboarding/eSIM-activation flow, **Home member card**, **Perks hub**, **Concierge agent** chat.
✅ *Accept:* runs on iOS/Android (Expo Go / simulator) AND Expo Web; member card + perks render per tenant in EN and HE; concierge handles a plan-change and a perk-recommendation conversationally (simulated).

**Phase 4 — Operator depth**
Catalog, Subscriptions (+ bulk Provisioning Agent job), Subscribers-360, Billing/Accounting dashboards (+ Billing Agent), Engagement/Perks (+ Campaign Agent), Analytics (+ Analytics Agent), Settings (brand editor + agent provider toggle).

**Phase 5 — Fan depth**
Plan & Usage (with spend cap), Exclusive content + feedback, Tickets/Shows, Community/VIP moments, **Family & Safety (parent dashboard, caps, location/safety, trust signals)**, **Money (financial-literacy layer)**, **Travel (international fixed-price passes)**, **Feed & Live + social engagement layer (For-You feed, Stories, Live, streaks, leaderboards, challenges, referral) with moderation**, the **two-audience onboarding with "Bring a parent" hand-off + seamless port-in**, Profile.

**Phase 6 — Polish & deploy**
Motion pass, empty/error/loading states everywhere, a11y + RTL audit, demo seed scenarios. Deploy Console to **Vercel**; export Fan App to **Expo Web** and deploy that to **Vercel** too for browser presentation.

---

## 14. Conventions & quality bar

- **TypeScript strict**; no `any`. Validate all external/mock inputs with **Zod**.
- **No raw strings** in UI — i18n keys only. **No left/right** — logical/`start`/`end` only.
- **No tenant hardcoding** — read from `TenantConfig`. **No secrets** in code.
- Components small, accessible, with explicit loading/empty/error states. Optimistic mutations via TanStack Query.
- Agent flows must stream visibly and respect approval gates for important actions.
- Unit tests for `domain` schemas, mock services, and agent tool contracts. Keep the service interface stable — it's the seam real backends plug into later.
- Conventional commits; small PR-sized changes per phase.

---

## 15. Deployment

- **Console** → Vercel (Next.js 16, Turbopack). Path-based tenant routing for a single deploy in the demo.
- **Fan App** → Expo (EAS) for native; **Expo Web export → Vercel** for the browser preview used in presentations.
- **Env flags:** `ORBIT_AGENT_PROVIDER=simulated|llm` (default `simulated`); `ORBIT_PERSIST=off|local` (default `off`). LLM keys only loaded when provider=`llm`; never committed.

---

## 16. Glossary (so agents and devs share context)

- **MVNO** — Mobile Virtual Network Operator; sells branded mobile service over a host network it doesn't own. Here, each **tenant**.
- **MVNE/MVNA** — the enabler/aggregator platform that manufactures MVNOs. ORBIT plays this role.
- **RAT** — Radio Access Technology (4G/5G).
- **APN** — Access Point Name; the gateway config for data sessions.
- **IMSI / MSISDN / ICCID** — subscriber identity / phone number / SIM identifier; allocated from ranges.
- **eSIM** — embedded SIM, activated over the air in-app (the minutes-long join). **This MVNO is eSIM-only — no physical SIM.** EID/ICCID identify it in data only.
- **Zero-rating** — traffic (e.g. the artist's streams) that doesn't count against data allowance.
- **ARPU / Churn / MRR** — avg revenue per user / attrition rate / monthly recurring revenue.
- **Tier** — fan loyalty level (listener → regular → superfan → inner-circle) gating perks.

---

*End of spec. Build to this exactly; keep the service interfaces clean so real telecom, billing, and AI backends drop in later without UI changes.*
