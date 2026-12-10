# Data Layer

Active-record style: models know how to save themselves; services own the HTTP; the `cast-response` library maps raw JSON into class instances.

## Core pieces (all under `src/core/`)

| File | Role |
|---|---|
| `abstracts/base-crud-service.ts` | `BaseCrudService<Model>` — load, getPaged, create, update, delete, activate/deactivate; injects `HttpClient` + `UrlService`; `@CastResponse()` decorates methods so responses become model instances |
| `abstracts/base-crud-model.ts` | `BaseCrudModel<Model, Service>` — `create/update/delete/save()` delegate to the model's service, resolved by name |
| `services/service-registry.ts` | Static `Map<string, service>`; models look their service up here |
| `mixins/register-service-mixin.ts` | Auto-registers a service into `ServiceRegistry` on construction |
| `mixins/has-service-mixin.ts` | Gives models `$$getService$$()` using `$$__service_name__$$` |
| `contracts/` | Interfaces the abstracts implement (`BaseCrudServiceContract`, `ServiceContract`, ...) |
| `interceptors/model-interceptors/general-interceptor.ts` | cast-response interceptor: transforms payloads before send / after receive |
| `interceptors/http-interceptors/` | Functional Angular interceptors: `loading` (spinner), `Auth` (token), `utc-date` |

## Writing a service

```ts
@Injectable({ providedIn: 'root' })
export class WorkshopService extends BaseCrudService<Workshop> {
  serviceName = 'WorkshopService';           // key in ServiceRegistry
  getUrlSegment() { return this.urlService.URLS.WORKSHOP; }  // endpoint from core/constants/endpoints.ts
}
```

Rules:
- One service per business domain, under `src/core/services/<domain>/`. Do NOT add another domain's endpoint to your service (e.g. lookups belong to the generic lookup services in `core/services/lookups/`, backed by `abstracts/lookup-base.service.ts` / `enum-base.service.ts`).
- New endpoint paths go in `src/core/constants/endpoints.ts`; runtime base URL comes from `resources/environment.json` (see overview.md).
- Responses unwrap `ResponseData`/`ListResponseData`/`PaginatedListResponseData` envelopes (`src/shared/models/shared/response/`).

## Writing a model

```ts
export class Workshop extends BaseCrudModel<Workshop, WorkshopService> {
  override $$__service_name__$$ = 'WorkshopService';
  // ...properties mirroring the backend DTO
  buildForm() { return { name: [this.name, [Validators.required]], ... }; }
}
```

- Form models live in `src/shared/models/features/<service>/` (parent model + one file per wizard step).
- `buildForm()` returns the control config consumed by `fb.group(...)` in the steps config.
- The parent model aggregates step sub-models so the serialized object matches the backend request shape exactly; see new-eservice-guide.md.

## Validators

Shared validators in `src/shared/validators/` (organized per `VALIDATOR_ORGANIZATION_SUMMARY.md`). Frontend validation intentionally mirrors backend FluentValidation rules — when backend validators change, update the matching frontend validator (example mapping documented in `FRONTEND_VALIDATION_IMPLEMENTATION.md`).
