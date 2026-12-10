# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Angular 20 standalone-component SPA (no NgModules) for SCEGA external e-services: citizens/companies apply for event licenses (workshops, exhibitions, conferences, visas, etc.) through multi-step wizard forms. Bilingual Arabic/English with RTL support.

## Commands

```bash
npm start          # ng serve → http://localhost:4200
npm run build      # ng build (output in dist/)
npm test           # Karma + Jasmine
ng test --include='**/some.spec.ts'   # single spec file
npm run format     # prettier on src/**
npm run json:server  # mock API from db/db.json
```

No lint script is configured. The backend API base URL comes from `src/resources/environment.json` (`BASE_ENVIRONMENT` selects the key in `ENVIRONMENTS_URLS`) — loaded at runtime by `ConfigService`, not Angular environment files.

## Architecture — read these before non-trivial work

Deep docs live in `docs/architecture/` (kept short on purpose):

- `docs/architecture/overview.md` — layers, bootstrap, routing, i18n, UI stack
- `docs/architecture/data-layer.md` — BaseCrudService/BaseCrudModel active-record pattern, cast-response, interceptors
- `docs/architecture/new-eservice-guide.md` — **the recipe for adding a new e-service wizard** (models → service → resolver → steps config)
- `docs/architecture/conventions.md` — path aliases, naming, import boundaries, i18n namespaces
- `src/shared/components/stepper/docs/README.md` — ConfigStepper component API

### 30-second map

| Path | Role |
|---|---|
| `src/core/` | Singletons: services, guards, interceptors, resolvers, routes, enums, contracts, mixins, abstracts |
| `src/shared/` | Reusable UI (stepper, form-controls, generic-* components), models (incl. per-feature form models), validators, pipes |
| `src/features/pages/<domain>/` | Business wizards: `exhibition/`, `meeting/`, `summit/`, `visa/`, `forum/`, `orders/`... |
| `src/features/app/` | Root `AppComponent` (NOT `src/app/` — that only holds a test component) |
| `src/core/routes/` | All route files; features are lazy-loaded via `loadComponent` |
| `public/assets/i18n/<ns>/{en,ar}.json` | Namespaced translations, merged by a custom multi-file TranslateLoader |

Key pattern in one line: each e-service is a parent model aggregating one sub-model per wizard step (mirroring the backend DTO); each sub-model has `buildForm()`; a `*-steps.config.ts` wires sub-models + step components into the shared `ConfigStepper`; models extend `BaseCrudModel` and call their own service (`save()`/`create()`/`update()`) via the `ServiceRegistry`.

## Critical gotchas

- **Duplicate folders are BOTH live**: `features/pages/meeting/` AND `features/pages/meting/`; `exhibition/job-fair/` AND `exhibition/jop-fair/`. Before editing, grep `src/core/routes/` to find which variant the route actually loads.
- Many source files start with a UTF-8 BOM (`﻿`) — preserve it; exact-match string edits on line 1 must include it.
- `@core/config/*` alias maps to `src/core/app-configs/*` (not `src/core/config/`). See `tsconfig.json` paths.
- Import boundaries (see `README-structure.md`): features → may import core/shared; shared → core only; core → neither. No cross-feature imports.
- Repo is mid-migration to this structure (`MIGRATION_PROGRESS.md`); legacy naming (`genaric-*`, PascalCase service folders like `core/services/Master/`) still exists — follow the new conventions for new code, don't mass-rename opportunistically.
- Default branch and PR target is `dev`. Governance rules: `docs/branching-strategy.md`, `docs/merge-strategy.md`.

## UI stack

PrimeNG 20 (Aura theme, primary component lib) + Tailwind 4 + `@3p-dga-style/shared-styles` (DGA design system). Angular Material, ng-zorro and ngx-bootstrap also appear in legacy areas — prefer PrimeNG + shared `generic-*`/`form-controls` components for new work.
