# RouteScope

**Location intelligence for commuters, corridors and communities in Redlands, San Bernardino and Riverside, California.**

RouteScope is a front-end portfolio project that compares candidate sites by transit access, EV charging, demographics and business density — the kind of site-selection question a market analyst asks before choosing where to open, invest or build.

It is built with **React, strict TypeScript and the ArcGIS Maps SDK for JavaScript**, around a data-service layer that runs fully offline on local GeoJSON today and is designed to swap to an ArcGIS FeatureLayer without UI changes.

> ⚠️ **All site data is synthetic.** Coordinates are approximate and every metric is invented for demonstration. Nothing here is real census, Esri or transit-agency data.

---

## Status

| Area                                                                                 | Status                |
| ------------------------------------------------------------------------------------ | --------------------- |
| Typed domain model + sample GeoJSON (6 sites)                                        | ✅ Done               |
| Strict TypeScript, type-aware ESLint, Prettier, LF line endings                      | ✅ Done               |
| Design tokens (3 layers) bridged to the Calcite Design System, light/dark            | ✅ Done               |
| Swappable `SiteService` with runtime validation, typed errors, caching, cancellation | ✅ Done               |
| `useSites` React hook with loading / error states and race-condition safety          | ✅ Done               |
| Unit and hook tests — Vitest + React Testing Library (45 tests)                      | ✅ Done               |
| ArcGIS map with category renderer                                                    | 🗓️ Planned — Sprint 3 |
| Reusable Web Component (`<rs-metric-chip>`) + Storybook                              | 🗓️ Planned — Sprint 3 |
| GitHub Actions CI/CD, coverage, deployment                                           | 🗓️ Planned — Sprint 4 |

---

## Architecture

Data flows one way. UI and map components never fetch data themselves; they receive typed `Site[]` from a hook and send user events back up.

```
┌──────────────── DATA SOURCE (swappable) ────────────────┐
│  public/data/sites.geojson     ArcGIS FeatureLayer REST  │
│  (fetched like a REST API)     (planned)                 │
└──────────────────────────┬───────────────────────────────┘
                           │ unknown JSON (untrusted)
┌──────────────── SERVICE LAYER  src/services/sites ───────┐
│  SiteService (interface)  ← the only thing the UI knows  │
│   ├─ LocalGeoJsonSiteService  fetch · cache · abort      │
│   └─ FeatureLayerSiteService  (planned)                  │
│  siteMapper: unknown → validated domain Site             │
│  SiteServiceError: kind = http | network | parse | aborted│
└──────────────────────────┬───────────────────────────────┘
                           │ Site[]  (typed, readonly)
┌──────────────── STATE  src/features/sites/hooks ─────────┐
│  useSites(query) → loading | success | error             │
└──────────────┬──────────────────────────────┬────────────┘
               ▼                              ▼
     ArcGIS Map (planned)           Reusable UI components
     src/features/map               src/components, src/web-components
```

### Key design decisions

- **Trust boundary at the mapper.** `response.json()` is treated as `unknown` and validated field by field. Invalid features are reported in `issues` instead of crashing the load or being silently dropped. A `satisfies Record<keyof SiteAttributes, …>` schema makes the compiler fail if a new field is added but not validated.
- **DTO vs domain model.** `SiteAttributes` is flat and primitive-only, mirroring FeatureLayer attributes; `Site` is nested, camelCase and readonly for the UI. Swapping the data source only touches the mapper side.
- **One error type.** Every implementation throws `SiteServiceError` with a `kind`, so the UI never depends on `fetch` or ArcGIS error shapes. `fetch` does not reject on HTTP 404/500, so `response.ok` is checked explicitly.
- **Cache and cancellation that don't fight.** The GeoJSON is fetched and mapped once; later queries only re-filter. A caller's `AbortSignal` cancels _that caller's wait_, not the shared download, so one unmounting component cannot poison the cache for others. Failed loads are never cached.
- **Derived loading state.** `useSites` stores only settled results keyed by query; `loading` is derived when the key doesn't match. No `setState` in the effect body, no flash of stale data, and a stale response that arrives late can never overwrite the newest query.
- **Design tokens as CSS custom properties** (primitive → semantic → Calcite bridge), so they pierce Shadow DOM in Web Components. Map symbols are drawn with WebGL and cannot read `var(--…)`, so `readToken()` resolves the real color for renderers.

---

## Tech stack

| Concern  | Choice                                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| UI       | React 19, TypeScript (strict + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`) |
| Build    | Vite                                                                                                           |
| Mapping  | ArcGIS Maps SDK for JavaScript (`@arcgis/map-components`, `@arcgis/core`), Calcite Design System               |
| Data     | GeoJSON (RFC 7946, `[lng, lat]`) via a `SiteService` abstraction                                               |
| Testing  | Vitest, React Testing Library, jsdom                                                                           |
| Quality  | ESLint (`typescript-eslint` `strictTypeChecked`, react-hooks), Prettier, `.gitattributes` (LF)                 |
| Workflow | GitHub Issues (user stories), Milestones (sprints), Projects board, squash-merge PRs                           |

---

## Getting started

**Prerequisites:** Node.js 20.19+ or 22.12+, npm.

```bash
git clone https://github.com/kevint1108/RouteScope.git
cd RouteScope
npm ci
npm run dev
```

Open http://localhost:5173.

### Scripts

| Command                           | What it does                                    |
| --------------------------------- | ----------------------------------------------- |
| `npm run dev`                     | Start the Vite dev server with HMR              |
| `npm run build`                   | Type-check (`tsc -b`) then build for production |
| `npm run preview`                 | Serve the production build locally              |
| `npm run test`                    | Run all tests once (CI mode)                    |
| `npm run test:watch`              | Re-run tests on file changes                    |
| `npm run lint` / `lint:fix`       | Type-aware ESLint                               |
| `npm run format` / `format:check` | Prettier                                        |
| `npm run typecheck`               | TypeScript only                                 |

---

## Testing

45 tests across 4 files, colocated with the code they test:

| Suite                             | Tests | Covers                                                                                           |
| --------------------------------- | ----- | ------------------------------------------------------------------------------------------------ |
| `siteMapper.test.ts`              | 18    | Valid mapping, CSV parsing, 7 rejection reasons, invalid geometry, collection-level parse errors |
| `filterSites.test.ts`             | 8     | Each filter, AND-combination, empty arrays, no input mutation                                    |
| `LocalGeoJsonSiteService.test.ts` | 12    | Success; HTTP / network / parse errors; cache; failures not cached; cancellation                 |
| `useSites.test.ts`                | 7     | Loading → success/error, value-based query comparison, race conditions, abort on change/unmount  |

Every acceptance criterion of the data-layer user stories maps to at least one test. Hook race tests use a fake `SiteService` so out-of-order responses can actually be simulated, and the suite was **mutation-checked**: removing `controller.abort()` from the hook makes three tests fail.

Test fixtures live in `src/test/fixtures` and are independent of the demo GeoJSON, so changing demo data never breaks tests.

---

## Project structure

```
src/
├── features/
│   └── sites/hooks/        useSites + tests
├── services/
│   └── sites/              SiteService contract, error, mapper, filter, GeoJSON service + tests
├── styles/                 tokens.css (3-layer tokens), tokens.ts (typed token helpers)
├── test/fixtures/          test-only data builders
└── types/                  site.ts — DTO and domain types
public/data/sites.geojson   synthetic sample data (6 sites)
docs/sprints/               sprint reviews and retrospectives
```

---

## How this project is run

RouteScope is planned and delivered in one-week Scrum sprints on GitHub:

- **User stories** are Issues written as _As a … I want … so that …_ with Given/When/Then acceptance criteria.
- **Sprints** are Milestones; the Projects board tracks user stories only.
- **One story → one branch → one PR** (`Closes #N`), with a Definition of Done checklist from the PR template. `main` is protected and history is kept linear with squash merges.
- Each sprint ends with a written **review and retrospective** in [`docs/sprints`](docs/sprints).

| Sprint | Goal                                                                                       | Points  |
| ------ | ------------------------------------------------------------------------------------------ | ------- |
| 1      | Project foundation: tooling, types, design tokens, workflow                                | 5       |
| 2      | Load sites through a swappable, tested `SiteService` — [review](docs/sprints/sprint-02.md) | 11      |
| 3      | Show sites on an ArcGIS map with reusable, documented UI components                        | planned |
| 4      | Automated CI/CD and a deployed app                                                         | planned |

---

## Author

[@kevint1108](https://github.com/kevint1108)
