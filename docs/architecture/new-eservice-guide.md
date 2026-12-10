# Adding a New E-Service Wizard

The recipe every e-service (workshop, gathering, informative exhibition, ...) follows. Copy the closest existing service as a template — `workshop` (under `features/pages/meeting/workshop/`) is a good modern reference.

## 1. Models — one per step, one parent

Location: `src/shared/models/features/<service>/`

- Create one model file per wizard step (e.g. `informative-details.ts`), each with its properties + validation in `buildForm()`. Each step model mirrors the backend step DTO exactly.
- Create a parent model (e.g. `Informative`) extending `BaseCrudModel` that holds the step sub-models as properties — its serialized shape must equal the backend create/update request body. Give it an `initializeSubModels()` that hydrates sub-model instances (needed for edit/draft, where plain JSON comes back).

## 2. Service

Location: `src/core/services/<domain>/`

Extend `BaseCrudService<ParentModel>`, set `serviceName` and `getUrlSegment()` (base URL segment for this service, e.g. `/informative`). Add only endpoints belonging to this service — lookups have their own generic services (`core/services/lookups/`), never duplicated per feature.

See data-layer.md for the service/model contracts.

## 3. Resolver

Location: `src/core/resolvers/<domain>/<service>/`

Handles the pre-load for **edit**, **clone**, and **draft** flows plus any lookups the wizard needs before render. Copy an existing resolver — the shape is nearly identical across services.

## 4. Steps config

Location: `src/features/pages/<domain>/<service>/<service>-steps.config.ts`

Factory function wiring sub-models + step components into the shared stepper:

```ts
export function createXxxSteps(fb: FormBuilder, model = new Xxx(), translate: TranslateService) {
  model.initializeSubModels();
  const detailsModel = model.detailsSubModel || new Details();
  return defineSteps([
    {
      id: 'event-details',                      // unique per step
      label: 'XXX.STEPS.EVENT_DETAILS',         // i18n key
      stepName: 'STEPS_MARK.STEP_1',
      component: EventDetailsStepComponent,
      requireValidForm: true,
      form: fb.group(detailsModel.buildForm()),
      prime: { icon: 'pi pi-id-card', badge: '1', headerClass: 'step-header-1' },
    },
    // ...one entry per step
  ]);
}
```

`defineSteps` and the full step option surface (conditional `visible`, hooks, auto-save) are documented in `src/shared/components/stepper/docs/`.

## 5. Wizard host component + step components

Location: `src/features/pages/<domain>/<service>/`

- `steps/` folder — one component per step (dumb; bound to its step form).
- `<service>_new/` (or similar) — the host component. HTML is boilerplate (copy it, change the header title key). The `.ts` is where all orchestration lives: filling forms with resolved data on edit/draft, pre-submit hooks, overriding create/submit behavior. Extend/compose `base-stepper-host.component.ts` from `src/shared/components/stepper/`.
- Sibling flows follow the same pattern: `<service>-preview/`, `<service>-modification/`, `<service>-cancel/`.

## 6. Routes + i18n

- Register routes in `src/core/routes/` (domain sub-file, e.g. `meeting-route/<service>.routes.ts`, then spread into `app.routes.ts`). Attach the resolver and guards there.
- Add translations: `public/assets/i18n/<service>/{en,ar}.json` + register the namespace in `src/core/app-configs/multi-translate-loader.ts`.

## Checklist

- [ ] Step models with `buildForm()` + parent model with `initializeSubModels()`
- [ ] Service extends `BaseCrudService`, endpoint in `core/constants/endpoints.ts`
- [ ] Resolver covering edit/clone/draft
- [ ] `*-steps.config.ts` with `defineSteps`
- [ ] Host component + step components; preview/modification/cancel flows if required
- [ ] Routes registered; ar + en translation namespaces registered
- [ ] `npm run build` passes; wizard smoke-tested in both languages (RTL!)
