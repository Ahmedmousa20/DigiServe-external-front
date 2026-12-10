# Overview

Angular 20, standalone components only, strict TypeScript. SPA for SCEGA external e-services (event/exhibition/meeting licensing). Users fill multi-step wizards; drafts, edits, clones and cancellations of requests are first-class flows.

## Bootstrap chain

```
src/main.ts
  → bootstrapApplication(AppComponent from @features/app, appConfig)
  → appConfig: src/core/app-configs/app.config.ts
      - configInit (APP_INITIALIZER): ConfigService.load() fetches resources/environment.json
      - provideHttpClient(withFetch, withInterceptors([loading, Auth, utcDate]))
      - provideInterceptors([GeneralInterceptor])   ← cast-response model interceptors
      - provideRouter(routes from @core/routes/app.routes)
      - PrimeNG (Aura theme), TranslateModule (custom multi-file loader), MatDialogModule
```

`main.server.ts` / `server.ts` exist for SSR but hydration is currently disabled (`provideClientHydration()` commented out in app.config).

## Runtime configuration

No Angular `environment.ts`. `src/resources/environment.json` is fetched at startup:

- `ENVIRONMENTS_URLS` + `BASE_ENVIRONMENT` → `ConfigService.BASE_URL`
- `UrlService` prefixes `BASE_URL` onto endpoint paths from `src/core/constants/endpoints.ts` and exposes them as `urlService.URLS.<KEY>`

To point at a different backend: edit `environment.json`, no rebuild logic involved.

## Routing

All routes live in `src/core/routes/` (not next to features):

- `app.routes.ts` — root; composes domain route arrays (`adminRoutes`, `workshopRoutes`, `visaRoutes`, ...)
- Sub-files grouped by domain: `meeting-route/`, `summit-route/`, `visa/`, `auth.routes.ts`, `admin.routes.ts` (large, ~3000+ lines)
- Everything is lazy: `loadComponent: () => import(...)`
- Protected shell: `authGuard` + `MainLayoutComponent` (`src/shared/layout/main/main-layout/`); root path uses `initialRedirectGuard` → `InitialRedirectComponent`
- Guards in `src/core/guards/` (auth, guest, i18n, resolver-check-data, valid-linked-account, ...)
- Resolvers in `src/core/resolvers/` prefetch data for edit/clone/draft flows before wizard load

## i18n

- ngx-translate with `MultiHttpLoaderFactory` (`src/core/app-configs/multi-translate-loader.ts`): merges `public/assets/i18n/{en,ar}.json` with per-namespace files `public/assets/i18n/<namespace>/{en,ar}.json` (workshop, gathering, internship, file-upload, ...)
- Adding a namespace = add folder + register it in the loader's resource list
- Arabic is RTL: global `rtl.scss`; language init in `src/core/inits/language-init.factory.ts`

## Layers

```
features (business wizards)  →  may import  →  shared, core
shared   (reusable UI/models/validators)  →  core only
core     (singletons, contracts, routes)  →  nothing internal
```

`src/app/` is a near-empty legacy folder (one test component). The real root component is `src/features/app/app.component.ts`.

## State

No NgRx. State is: services with RxJS/signals, a tiny `ServiceRegistry` (static map), and a few store classes in `src/core/state/` (`register.store.ts`, `company-inquiry.store.ts`, summary-modification stores). Wizard progress can auto-persist to localStorage via the stepper.

## Realtime & misc

- SignalR (`@microsoft/signalr`) for notifications (`src/core/services/notification-service.ts`)
- `crypto-js` encryption service, `jwt-decode` for tokens, `moment-hijri` for Hijri dates, `xlsx` for exports, Chart.js for dashboards
