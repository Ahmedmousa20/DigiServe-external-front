# E-Service External

The applicant portal for SCEGA licensing services. Individuals and organizations register, submit event applications, manage requests and payments, and track licenses in Arabic or English. The portal uses the shared E-Service Back API.

## What applicants can do

| Area | Features |
| --- | --- |
| Authentication and onboarding | Sign in, verify identity through Nafath, complete OTP flows, register, and recover an account by email or mobile |
| Accounts and profiles | Switch between individual and linked-entity profiles. Register or update companies, government bodies, venues, speakers, professional associations, charities, and training centers |
| Licensing services | Apply for commercial, consumptive, informative, nonprofit, and other exhibition types. Meeting and event flows cover workshops, internships, lectures, gatherings, seminars, conferences, and forums. Also supports visa attestation and applicable accompanying exhibitions |
| Application lifecycle | Create, save drafts, resume, edit, copy, preview, and submit requests. Initiate or update supported modifications and cancellations |
| Orders and payments | Track orders and request status, view request details and action history, review invoices, and follow applicable payment flows |
| Applicant support | View notifications, submit or follow customer-service requests, manage profile details, and verify a license by license number |

## Architecture

- **UI.** Angular 20.3 SPA with standalone components and TypeScript. PrimeNG 20 (Aura), Tailwind CSS 4, shared DGA styles, Angular Material dialogs, and SCSS provide the UI. ngx-translate merges base and feature dictionaries at runtime. Arabic uses RTL layouts, and Hijri/Gregorian dates use Moment and moment-hijri.
- **Form wizards.** Each service maps its request DTO to a parent model with one child model per step. The child models build reactive forms. A step configuration wires each form to a component, validation rules, navigation, summaries, and submission in the shared [ConfigStepper](src/shared/components/stepper/docs/README.md).
- **Routing and state.** Lazy feature routes sit under public or protected shells. Guards check sessions and linked accounts. Resolvers hydrate edit, copy, and draft flows. RxJS, signals, and feature stores maintain session and wizard state.
- **API layer.** `BaseCrudService`, `BaseCrudModel`, and `ServiceRegistry` support common operations. `cast-response` maps API responses to typed models. HTTP interceptors coordinate credentials, session refresh, loading, and UTC date conversion.
- **Shared capabilities.** Reusable validators and form controls, [file upload and attachment previews](src/shared/file-upload/README.md), [region/city selection](src/shared/region-city-selector/README.md), terms and conditions dialogs, and SignalR notifications.

## Run locally

Use Node.js 22, the npm version bundled with it, and an E-Service Back instance.

```bash
npm ci --legacy-peer-deps
npm start
```

Open [localhost:8002](http://localhost:8002). The app loads `resources/environment.json` at startup. In [the source configuration](src/resources/environment.json), set `BASE_ENVIRONMENT` to a key in `ENVIRONMENTS_URLS`. With the API running on port 5000, use `http://localhost:5000` for that key and `api` for `API_VERSION`. Use the same hostname for the portal and API during local testing, and allow the portal origin in the API's CORS configuration. Nafath, SMS, payer, and account-verification flows require the corresponding backend integrations.

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build under `dist/eservice-external-frontend/` |
| `npm run watch` | Development build in watch mode |
| `npm test` | Karma and Jasmine unit tests |
| `npm run format` | Format source files with Prettier |

Serve the browser build with an `index.html` fallback for deep links and the deployment's own `resources/environment.json`. The source contains GitHub deployment workflows and Windows/IIS deployment tooling. [Deployment guide](scripts/frontend/deploy.md)

## Developer guide

| Path | Responsibility |
| --- | --- |
| `src/features/app/` | Application root |
| `src/features/pages/` | Service-specific licensing wizards, orders, and customer-service requests |
| `src/features/auth/`, `src/features/user/`, and `src/features/payment/` | Entry routes, account workflows, and payment UI |
| `src/core/` | Configuration, routing, guards, resolvers, services, interceptors, and shared state |
| `src/shared/` | Models, reusable UI, file upload, validators, and pipes |
| `public/assets/i18n/` | Arabic and English dictionaries grouped by feature |

See the [architecture documentation](docs/architecture/README.md), [data layer](docs/architecture/data-layer.md), [guide to adding an e-service](docs/architecture/new-eservice-guide.md), [validation](src/shared/validators/README.md), and [branching conventions](docs/branching-strategy.md).

The companion repositories are `eservice-internal` for the staff portal and `eservice-back` for the ASP.NET Core API, persistence, and workflow engine integration.
