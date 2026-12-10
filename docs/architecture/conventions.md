# Conventions & Gotchas

## Path aliases (`tsconfig.json`)

| Alias | Target | Note |
|---|---|---|
| `@core/*` | `src/core/*` | |
| `@core/config/*` | `src/core/app-configs/*` | ⚠️ NOT `src/core/config/` |
| `@shared/*` | `src/shared/*` | |
| `@features/*` | `src/features/*` | top-level only; don't deep-import another feature's internals |

Always import via aliases, never relative paths across layer boundaries.

## Import boundaries

- `features` → may import `core`, `shared`. Never another feature; promote shared code to `@shared` instead.
- `shared` → may import `core` only.
- `core` → imports nothing internal.
- Feature-internal shared code goes in `features/pages/<domain>/shared*/` folders.

## Naming

- Files/folders: `kebab-case` with type suffix — `.component.ts`, `.service.ts`, `.guard.ts`, `.resolver.ts`, `.model.ts`, `.enum.ts`, `.validator.ts`, `.routes.ts`, `*-steps.config.ts`
- Classes: `PascalCase`. No redundant suffixes (`toast.service.ts`, not `toast-service.service.ts`)
- Legacy violations exist (`genaric-*`, `core/services/Master/`, PascalCase folders). Follow the new convention for new code; don't mass-rename outside a dedicated refactor PR (see `MIGRATION_PROGRESS.md`).

## i18n keys

- Namespaced per feature: `WORKSHOP.STEPS.EVENT_DETAILS` lives in `public/assets/i18n/workshop/{en,ar}.json`
- Global/common keys in `public/assets/i18n/{en,ar}.json`
- Every user-facing string needs BOTH `en` and `ar` entries; test layouts in RTL

## Formatting

Prettier (`.prettierrc`) via `npm run format`. `.editorconfig` applies. No ESLint configured yet.

## Gotchas (verified, real)

1. **Duplicate live folders.** `features/pages/meeting/` and `features/pages/meting/` BOTH exist and BOTH are referenced by routes (66 vs 8 files as of 2026-09). Same for `exhibition/job-fair/` vs `exhibition/jop-fair/`. Grep `src/core/routes/` for the actual import before editing either variant.
2. **UTF-8 BOM.** Many `.ts` files start with `﻿`. Keep it; tooling that rewrites line 1 must account for it.
3. **`src/app/` is a decoy.** Root component is `src/features/app/app.component.ts`; `src/app/` holds only a test-interceptor component.
4. **`admin.routes.ts` is huge** (3000+ lines). Search by path string, don't read linearly.
5. **Runtime config, not build config.** API URLs come from `src/resources/environment.json` at runtime; there are no Angular `environment.ts` files or file-replacement builds.
6. **Mixed UI libraries.** PrimeNG is the standard for new work; Material/ng-zorro/ngx-bootstrap linger in legacy screens — don't introduce them into new features.

## Git workflow

- Branch from and PR into `dev`. Branch naming/merge rules: `docs/branching-strategy.md`, `docs/merge-strategy.md`; CI gates: `docs/quality-checks.md`; review ownership: `.github/CODEOWNERS`.
