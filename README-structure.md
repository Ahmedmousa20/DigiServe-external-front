# Angular Frontend Structure Audit & Restructure Proposal

## Executive Summary

This document provides a comprehensive analysis of the current Angular project structure and proposes a clean, scalable reorganization suitable for a large SaaS application. The proposal includes a phased migration plan designed to minimize risk while establishing clear boundaries and conventions.

---

## 📋 Current Pain Points

### 1. **Scattered Core Concerns**

- **Top-level `services/` directory** exists outside `core/`, containing global services like `config.service.ts`, `encryption.service.ts`, `shared.service.ts`, and `url.service.ts`
- **Top-level `interceptors/` directory** exists separately from `core/`, containing HTTP and model interceptors
- **Top-level `stores/` directory** with only 3 files (`company-inquiry-store.ts`, `register.store.ts`, `baseEnumModel.ts`)
- **Result**: Core application concerns are fragmented across 4+ locations instead of being centralized

### 2. **Multiple `utils/` Dumping Grounds**

Three separate `utils/` folders exist with unclear boundaries:

| Location | Contents | Purpose |
|----------|----------|---------|
| `core/utils/` | `general-helper.ts` (24KB), `utils.ts`, `custom-prototypes.ts` | General application utilities |
| `shared/utils/` | `date-converter.util.ts` | Date conversion utilities |
| `shared/file-upload/utils/` | `file-upload.utils.ts` | File upload specific utilities |

**Issue**: No clear ownership rules; risk of duplication and confusion about where to add new utilities.

### 3. **Nested `shared/` Folders in Features**

Multiple feature modules contain their own `shared/` folders, creating confusion with the top-level `shared/`:

- `features/pages/exhibition/shared/`
- `features/pages/exhibition/order-data-shared/`
- `features/pages/exhibition/shared-exhibtion-component/`
- `features/pages/forum/shared/`
- `features/pages/forum/shared-preview/`
- `features/pages/meeting/shared-meeting-component/`

**Issue**: Unclear whether these are truly shared across features or just within their feature domain. Risk of cross-feature coupling.

### 4. **Inconsistent Naming Conventions**

- **Typo variations**: `genaric-*` vs `generic-*` (e.g., `genaric-select`, `genaric-checkbox` vs `generic-verification-component`)
- **Mixed casing in folder names**: Some use `PascalCase` (e.g., `services/Master`, `services/Login`), others use `kebab-case`
- **Service naming**: `toast-service.service.ts` (redundant `.service.service`), inconsistent with other files

### 5. **Services Scattered Across Multiple Locations**

Services exist in at least 4 different locations:

1. `src/services/` (top-level, 18+ services)
2. `src/services/shared/` (11+ services including `alert.service`, `spinner.service`, `language.service`)
3. `src/shared/services/` (subdirectory within shared)
4. Within `services/` subdirectories by domain (`services/Master/`, `services/Login/`, `services/Orders/`, etc.)

**Issue**: No clear pattern for where to place services; difficult to find specific services.

### 6. **Partial Path Alias Configuration**

The `tsconfig.json` has path aliases configured, but:

- Aliases point to scattered locations (e.g., `@/services/*` → `src/services/*` instead of `src/core/services/*`)
- Aliases like `@/http-interceptors/*` point to `src/interceptors/` outside `core/`
- No aliases for feature-internal boundaries
- Missing aliases for `@core/*`, `@shared/*` (only `@shared/*` exists for top-level)

### 7. **Unclear Feature Boundaries**

The `features/pages/` structure contains multiple feature domains (`exhibition`, `forum`, `meeting`, `customer-service`, `orders`), but:

- All grouped under `pages/`, which may not accurately represent their architectural role
- Some features have 300+ child items (e.g., `exhibition/` has 339 items, `forum/` has 223)
- No clear internal structure within large features (e.g., components, services, pages, state management)

---

## 🎯 Proposed Target Structure

### Overview

```
src/
├── app/
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.component.scss
│   ├── app.config.ts (or app.module.ts)
│   └── app.routes.ts
│
├── core/                        # Singleton services, app-wide state, guards, interceptors
│   ├── services/                # Core singleton services
│   │   ├── config.service.ts
│   │   ├── encryption.service.ts
│   │   └── ...
│   ├── interceptors/            # HTTP & model interceptors
│   │   ├── http/
│   │   └── model/
│   ├── guards/                  # Route guards
│   ├── resolvers/               # Route resolvers
│   ├── state/                   # App-level state management (stores)
│   │   ├── company-inquiry.store.ts
│   │   └── register.store.ts
│   ├── config/                  # App configuration
│   ├── constants/               # App-wide constants
│   ├── enums/                   # App-wide enums
│   ├── models/                  # Core domain models (types/interfaces)
│   ├── utils/                   # Core utility functions
│   ├── inits/                   # App initialization logic
│   └── index.ts                 # Barrel export
│
├── shared/                      # Reusable UI components, pipes, directives, validators
│   ├── components/              # Reusable UI components
│   │   ├── buttons/
│   │   ├── forms/
│   │   ├── modals/
│   │   ├── inputs/
│   │   └── ...
│   ├── directives/              # Shared directives
│   ├── pipes/                   # Shared pipes
│   ├── validators/              # Shared form validators
│   ├── models/                  # Shared UI/form models (non-domain)
│   ├── utils/                   # Shared utility functions (UI-focused)
│   └── index.ts                 # Barrel export
│
├── features/                    # Feature modules (business domains)
│   ├── auth/
│   │   ├── components/          # Feature-specific components
│   │   ├── pages/               # Routed page components
│   │   ├── services/            # Feature-specific services
│   │   ├── models/              # Feature-specific models
│   │   ├── state/               # Feature-specific state (if using state management)
│   │   ├── validators/          # Feature-specific validators
│   │   ├── guards/              # Feature-specific guards
│   │   ├── auth.routes.ts       # Feature routes
│   │   └── index.ts             # Public API barrel export
│   │
│   ├── exhibition/
│   │   ├── auction/
│   │   ├── awareness/
│   │   ├── commercial/
│   │   ├── shared/              # Shared WITHIN exhibition feature only
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── models/
│   │   ├── exhibition.routes.ts
│   │   └── index.ts
│   │
│   ├── forum/
│   ├── meeting/
│   ├── user/
│   └── ...
│
├── layouts/                     # Application shell/layout components
│   ├── main-layout/
│   ├── auth-layout/
│   └── public-layout/
│
├── assets/                      # Static assets (images, fonts, etc.)
├── styles.scss                  # Global styles
└── main.ts                      # Application bootstrap
```

---

## 📚 Folder Responsibilities

### Core Directory (`src/core/`)

> **Purpose**: Singleton services, app-wide configuration, guards, interceptors, and utilities used throughout the application.

| Subdirectory | Responsibility | Examples |
|--------------|----------------|----------|
| `services/` | App-scoped singleton services (config, auth, API clients, encryption) | `config.service.ts`, `encryption.service.ts`, `api.service.ts` |
| `interceptors/` | HTTP and model interceptors | `auth.interceptor.ts`, `error.interceptor.ts` |
| `guards/` | App-level route guards | `auth.guard.ts`, `permission.guard.ts` |
| `resolvers/` | App-level route resolvers | `user-profile.resolver.ts` |
| `state/` | Global state management (stores, if using signals/RxJS) | `app.store.ts`, `user.store.ts` |
| `config/` | Application configuration objects | `app.config.ts`, `environment.ts` |
| `constants/` | App-wide constants and static data | `api-endpoints.ts`, `app-constants.ts` |
| `enums/` | App-wide enumerations | `user-role.enum.ts`, `status.enum.ts` |
| `models/` | Core domain models/interfaces/types (business domain) | `user.model.ts`, `order.model.ts` |
| `utils/` | General-purpose utility functions (business logic helpers) | `date.utils.ts`, `validation.utils.ts` |
| `inits/` | Application initialization logic (APP_INITIALIZER providers) | `config.init.ts` |

**Import Rule**: Only `core` and `shared` modules can be imported by features. Core should **never** import from features.

---

### Shared Directory (`src/shared/`)

> **Purpose**: Reusable UI components, pipes, directives, and validators that can be used across multiple features.

| Subdirectory | Responsibility | Examples |
|--------------|----------------|----------|
| `components/` | Reusable presentational components | `button/`, `modal/`, `input/`, `dropdown/` |
| `directives/` | Reusable directives | `auto-focus.directive.ts`, `click-outside.directive.ts` |
| `pipes/` | Reusable pipes | `date-format.pipe.ts`, `currency.pipe.ts` |
| `validators/` | Reusable form validators | `email-validator.ts`, `phone-validator.ts` |
| `models/` | Shared UI/form models (not business domain) | `form-config.model.ts`, `table-column.model.ts` |
| `utils/` | UI-focused utility functions | `form.utils.ts`, `color.utils.ts` |

**Import Rule**: Shared can import from `core` but **never** from `features`. Features can freely import from `shared`.

---

### Features Directory (`src/features/`)

> **Purpose**: Self-contained feature modules organized by business domain. Each feature owns its components, services, state, and routing.

| Subdirectory (within each feature) | Responsibility | Examples |
|-------------------------------------|----------------|----------|
| `components/` | Feature-specific components (not routed) | `exhibition-form/`, `auction-card/` |
| `pages/` | Routed page components | `exhibition-list-page/`, `exhibition-detail-page/` |
| `services/` | Feature-specific services | `exhibition.service.ts`, `auction.service.ts` |
| `models/` | Feature-specific models/interfaces | `exhibition.model.ts`, `auction.model.ts` |
| `state/` | Feature-specific state management | `exhibition.store.ts` |
| `validators/` | Feature-specific validators | `exhibition-form.validator.ts` |
| `guards/` | Feature-specific guards | `exhibition-access.guard.ts` |
| `shared/` | Components/services shared ONLY within this feature | `exhibition/shared/components/` |
| `[feature].routes.ts` | Feature routing configuration | `exhibition.routes.ts` |
| `index.ts` | Public API (barrel export for feature) | Public exports only |

**Import Rule**: Features can import from `core` and `shared`, but **should NOT** import from other features. If cross-feature sharing is needed, move to `shared/`.

---

### Layouts Directory (`src/layouts/`)

> **Purpose**: Application shell and layout components (header, footer, sidebar, navigation).

| Subdirectory | Responsibility |
|--------------|----------------|
| `main-layout/` | Authenticated user layout (header, sidebar, footer) |
| `auth-layout/` | Authentication pages layout (login, register) |
| `public-layout/` | Public-facing pages layout |

---

## 🏗️ Naming Conventions & Rules

### File Naming

| Type | Convention | Example |
|------|------------|---------|
| **Components** | `kebab-case.component.ts` | `user-profile.component.ts` |
| **Services** | `kebab-case.service.ts` | `auth.service.ts` |
| **Guards** | `kebab-case.guard.ts` | `auth.guard.ts` |
| **Interceptors** | `kebab-case.interceptor.ts` | `token.interceptor.ts` |
| **Pipes** | `kebab-case.pipe.ts` | `date-format.pipe.ts` |
| **Directives** | `kebab-case.directive.ts` | `auto-focus.directive.ts` |
| **Models/Interfaces** | `kebab-case.model.ts` or `.interface.ts` | `user.model.ts`, `config.interface.ts` |
| **Enums** | `kebab-case.enum.ts` | `user-role.enum.ts` |
| **Validators** | `kebab-case.validator.ts` | `email.validator.ts` |
| **Utils** | `kebab-case.utils.ts` | `date.utils.ts` |
| **Constants** | `kebab-case.constants.ts` | `api-endpoints.constants.ts` |
| **Routes** | `kebab-case.routes.ts` | `app.routes.ts`, `auth.routes.ts` |

### Folder Naming

- **Always use `kebab-case`** for folder names
- **Examples**: `user-profile/`, `auth-service/`, `date-picker/`
- **Avoid**: `PascalCase`, `camelCase`, or `snake_case`

### Component/Service/Class Naming

- **Classes**: `PascalCase` (e.g., `UserProfileComponent`, `AuthService`)
- **Avoid redundant suffixes in file names**: ~~`toast-service.service.ts`~~ → `toast.service.ts`

### Consistency Fixes Needed

- Fix `genaric-*` → `generic-*` (typo)
- Standardize all folder names to `kebab-case` (remove `PascalCase` folders like `services/Master/`)

---

## 🔧 TypeScript Path Aliases

Update `tsconfig.json` to use clean, consistent path aliases that align with the new structure:

```json
{
  "compilerOptions": {
    "paths": {
      // Core aliases
      "@core/*": ["src/core/*"],
      "@core/services/*": ["src/core/services/*"],
      "@core/guards/*": ["src/core/guards/*"],
      "@core/interceptors/*": ["src/core/interceptors/*"],
      "@core/models/*": ["src/core/models/*"],
      "@core/enums/*": ["src/core/enums/*"],
      "@core/constants/*": ["src/core/constants/*"],
      "@core/utils/*": ["src/core/utils/*"],
      "@core/config/*": ["src/core/config/*"],
      
      // Shared aliases
      "@shared/*": ["src/shared/*"],
      "@shared/components/*": ["src/shared/components/*"],
      "@shared/directives/*": ["src/shared/directives/*"],
      "@shared/pipes/*": ["src/shared/pipes/*"],
      "@shared/validators/*": ["src/shared/validators/*"],
      "@shared/models/*": ["src/shared/models/*"],
      "@shared/utils/*": ["src/shared/utils/*"],
      
      // Features alias (top-level only; don't expose internals)
      "@features/*": ["src/features/*"],
      
      // Layouts alias
      "@layouts/*": ["src/layouts/*"],
      
      // Legacy aliases (deprecated but kept for migration)
      "@/models/*": ["src/core/models/*"],
      "@/services/*": ["src/core/services/*"],
      "@/utils/*": ["src/core/utils/*"]
    }
  }
}
```

### Benefits

- **Shorter imports**: `import { AuthService } from '@core/services/auth.service';`
- **Clearer intent**: Immediately obvious whether importing from core, shared, or features
- **Easier refactoring**: Path aliases act as indirection layer

---

## 📦 Migration Plan

### Overview

The migration is designed to be **incremental** and **low-risk**, allowing us to refactor without breaking the application.

### Phase 1: Move & Re-export (Low Risk)

**Goal**: Reorganize files into the target structure without changing imports throughout the codebase.

#### Steps

1. **Move top-level `services/` into `core/services/`**
   - Move all files from `src/services/` to `src/core/services/`
   - Create a barrel export at `src/services/index.ts` that re-exports from `src/core/services/`
   ```typescript
   // src/services/index.ts (temporary re-export barrel)
   export * from '../core/services/config.service';
   export * from '../core/services/encryption.service';
   // ... etc.
   ```
   - **Validation**: Build should pass; no runtime errors

2. **Move top-level `interceptors/` into `core/interceptors/`**
   - Move `src/interceptors/` → `src/core/interceptors/`
   - Create re-export barrel at `src/interceptors/index.ts`
   - Update tsconfig path alias `@/http-interceptors/*` to point to `src/core/interceptors/http-interceptors/*`

3. **Move top-level `stores/` into `core/state/`**
   - Move `src/stores/` → `src/core/state/`
   - Create re-export barrel at `src/stores/index.ts`
   - Rename for clarity: `company-inquiry-store.ts` → `company-inquiry.store.ts`

4. **Consolidate `utils/` folders**
   - Move `shared/utils/date-converter.util.ts` → `core/utils/date.utils.ts`
   - Move `shared/file-upload/utils/file-upload.utils.ts` → `shared/components/file-upload/file-upload.utils.ts` (keep it near the component)
   - Keep `core/utils/` as the primary general-purpose utils folder
   - Create re-export barrels for old locations

5. **Fix naming inconsistencies**
   - Rename `genaric-*` → `generic-*` folders and files
   - Rename `toast-service.service.ts` → `toast.service.ts`
   - Standardize folder names to `kebab-case`

6. **Create `layouts/` directory**
   - Move layout-related components from `shared/layout/` → `src/layouts/main-layout/`
   - Create barrel export

**Validation**:
- Run `npm run build` (or equivalent) — should succeed
- Run `npm run lint` — should pass
- Run existing unit tests (`npm run test`) — should pass
- Spot-check application in browser — basic flows should work

**Duration**: 1-2 days

---

### Phase 2: Consolidate Duplicates & Update Imports (Medium Risk)

**Goal**: Remove temporary re-export barrels and update imports to use the new structure directly.

#### Steps

1. **Search and replace imports**
   - Use IDE refactoring tools or global search/replace to update imports:
     ```typescript
     // Old
     import { ConfigService } from '@/services/config.service';
     
     // New
     import { ConfigService } from '@core/services/config.service';
     ```

2. **Remove re-export barrels**
   - Delete `src/services/index.ts`, `src/interceptors/index.ts`, `src/stores/index.ts`
   - Delete old `src/services/`, `src/interceptors/`, `src/stores/` folders (now empty)

3. **Consolidate feature `shared/` folders**
   - Review `features/pages/exhibition/shared/`, `features/pages/forum/shared/`, etc.
   - Decide:
     - If truly feature-specific → rename to `features/exhibition/shared/` (make it clear it's internal)
     - If reusable across features → move to `src/shared/components/`
   - Create barrel exports at `features/[feature]/index.ts` to control public API

4. **Update tsconfig path aliases**
   - Replace legacy aliases (`@/services/*`, `@/models/*`) with new aliases (`@core/*`, `@shared/*`)
   - Ensure all imports use new paths

**Validation**:
- Run `npm run build` — should succeed
- Run `npm run lint` — should pass
- Run unit tests — should pass
- Manual smoke testing of key features (auth, exhibition, forum, etc.)
- Check for any residual old imports

**Duration**: 2-3 days

---

### Phase 3: Enforce Boundaries & Lint Rules (Low Risk)

**Goal**: Prevent future violations of the structure using automated tooling.

#### Steps

1. **Add ESLint boundary rules**
   - Install `@nx/eslint-plugin` or `eslint-plugin-boundaries`
   - Configure rules to enforce:
     - `features/` cannot import from other `features/`
     - `shared/` cannot import from `features/`
     - `core/` cannot import from `features/`
   
   **Example ESLint config**:
   ```json
   {
     "rules": {
       "boundaries/element-types": [
         "error",
         {
           "default": "disallow",
           "rules": [
             {
               "from": "features",
               "disallow": ["features"],
               "message": "Features cannot import from other features. Move shared code to @shared or @core."
             },
             {
               "from": "shared",
               "disallow": ["features"],
               "message": "Shared cannot depend on features."
             },
             {
               "from": "core",
               "disallow": ["features", "shared"],
               "message": "Core cannot depend on features or shared."
             }
           ]
         }
       ]
     }
   }
   ```

2. **Document ownership rules in README**
   - Update main `README.md` or create `CONTRIBUTING.md`
   - Include ownership table, folder responsibilities, and import rules

3. **Add pre-commit hooks**
   - Ensure lint rules run on pre-commit (via Husky or similar)
   - Prevent commits that violate structure rules

**Validation**:
- Run `npm run lint` — should pass
- Intentionally violate a rule (e.g., import from another feature) — should fail lint
- Commit code — pre-commit hook should run lint

**Duration**: 1 day

---

### Migration Timeline

| Phase | Duration | Risk Level | Key Deliverable |
|-------|----------|------------|-----------------|
| **Phase 1**: Move & Re-export | 1-2 days | Low | Files reorganized, re-export barrels in place |
| **Phase 2**: Consolidate & Update Imports | 2-3 days | Medium | Old imports updated, barrels removed, duplicates consolidated |
| **Phase 3**: Enforce Boundaries | 1 day | Low | Lint rules active, boundaries enforced |
| **Total** | **4-6 days** | — | Clean, maintainable structure |

---

## ⚠️ Risk Mitigation

### Risks

1. **Breaking circular dependencies**: Moving files may expose hidden circular dependencies.
2. **Missed imports**: Global search/replace might miss dynamic imports or string-based imports.
3. **Test failures**: Tests that rely on specific file paths may break.
4. **Merge conflicts**: If multiple developers are working on branches, merge conflicts may increase.

### Mitigations

1. **Incremental approach**: Use barrels to re-export during Phase 1, allowing validation before full migration.
2. **Automated testing**: Run full test suite after each phase.
3. **Code freeze during migration**: Coordinate with team to avoid major feature work during Phases 1-2.
4. **Rollback plan**: Use Git to tag before each phase; rollback if critical issues arise.
5. **Pair review**: Have at least one other developer review structural changes before merging.

---

## ✅ Validation Checklist

After each phase, validate the migration with the following checks:

- [ ] **Build succeeds**: `npm run build` (or `ng build`) completes without errors
- [ ] **Linting passes**: `npm run lint` (or `ng lint`) passes
- [ ] **Unit tests pass**: `npm run test` (or `ng test`) passes all tests
- [ ] **Smoke test in browser**:
  - [ ] Login works
  - [ ] Navigate to at least 3 major features (e.g., Exhibition, Forum, Meeting)
  - [ ] Forms submit successfully
  - [ ] No console errors
- [ ] **E2E tests pass** (if applicable): Run E2E suite
- [ ] **No old import paths remain**: Search for old paths (e.g., `from 'src/services/'`, `from '@/services/'`)
- [ ] **Barrel exports removed** (Phase 2 only): Verify old re-export files are deleted

---

## 🚀 Bonus: Lint Rules & Tooling

### Recommended ESLint Plugins

1. **eslint-plugin-boundaries**: Enforce architectural boundaries
   ```bash
   npm install --save-dev eslint-plugin-boundaries
   ```

2. **@angular-eslint/eslint-plugin**: Angular-specific linting rules
   ```bash
   npm install --save-dev @angular-eslint/eslint-plugin
   ```

### Sample Boundary Configuration

`.eslintrc.json`:
```json
{
  "plugins": ["boundaries"],
  "settings": {
    "boundaries/elements": [
      { "type": "core", "pattern": "src/core/*" },
      { "type": "shared", "pattern": "src/shared/*" },
      { "type": "features", "pattern": "src/features/*" },
      { "type": "layouts", "pattern": "src/layouts/*" }
    ]
  },
  "rules": {
    "boundaries/element-types": [
      "error",
      {
        "default": "allow",
        "rules": [
          {
            "from": "features",
            "disallow": ["features"],
            "message": "Cross-feature imports are not allowed. Move shared code to @shared or @core."
          },
          {
            "from": "shared",
            "disallow": ["features"],
            "message": "Shared modules cannot depend on feature modules."
          },
          {
            "from": "core",
            "disallow": ["features", "shared"],
            "message": "Core modules cannot depend on shared or feature modules."
          }
        ]
      }
    ]
  }
}
```

---

## 📖 Conventions & Ownership Rules

### Import Hierarchy

```
        ┌───────────┐
        │  Features │  ← Business domains (can import from Core & Shared)
        └─────┬─────┘
              │
      ┌───────┴────────┐
      │                │
┌─────▼─────┐    ┌─────▼─────┐
│   Shared  │    │    Core   │  ← Core & Shared (independent, no cross-imports)
└───────────┘    └───────────┘
```

### Ownership Rules Summary

| Layer | Can Import From | Cannot Import From | Purpose |
|-------|-----------------|-------------------|---------|
| **Core** | External libraries only | Features, Shared | Singleton services, guards, interceptors, app config |
| **Shared** | Core, external libraries | Features | Reusable UI components, pipes, directives |
| **Features** | Core, Shared, external libraries | Other Features | Business domain logic |
| **Layouts** | Core, Shared, external libraries | Features | Application shell/layouts |

### When to Use Each Layer

- **Add to `core/`** if:
  - It's a singleton service used app-wide (e.g., `AuthService`, `ConfigService`)
  - It's an interceptor, guard, or resolver used globally
  - It's app-level configuration or constants

- **Add to `shared/`** if:
  - It's a reusable UI component (e.g., button, modal, input)
  - It's a pipe or directive used in multiple features
  - It's a validator or utility function for UI concerns

- **Add to `features/[feature]/`** if:
  - It's specific to a single business domain (e.g., `ExhibitionService`)
  - It's a page component or feature-specific component
  - It's a feature-specific model or state

- **Add to `features/[feature]/shared/`** if:
  - It's shared within a single feature (e.g., components used across multiple sub-features in Exhibition)
  - It's NOT reusable outside the feature

---

## 📅 Next Steps

1. **Review this proposal** with the team and stakeholders
2. **Create a feature branch**: `chore/fe-structure-audit` (from `dev`)
3. **Open a PR** with this README for discussion
4. **Upon approval**:
   - Schedule a "structure migration sprint"
   - Assign owners for each phase
   - Execute Phase 1 → Phase 2 → Phase 3
5. **Post-migration**:
   - Update onboarding documentation
   - Run a team knowledge-sharing session
   - Monitor for violations and refine lint rules as needed

---

## 📚 References

- [Angular Style Guide](https://angular.io/guide/styleguide)
- [Angular Architecture Best Practices](https://angular.io/guide/architecture)
- [ESLint Boundaries Plugin](https://github.com/javierbrea/eslint-plugin-boundaries)
- [Project Structure for Scalable Angular Apps](https://indepth.dev/posts/1235/how-to-structure-angular-apps)

---

**Document Version**: 1.0  
**Last Updated**: 2025-12-31  
**Author**: Pillarstc (with AI analysis)
