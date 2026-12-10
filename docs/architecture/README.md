# Architecture Docs

Short, pointer-style docs optimized for fast onboarding (human or AI agent). Each file is self-contained; read only what the task needs.

| Doc | Read when |
|---|---|
| [overview.md](overview.md) | First contact with the codebase; questions about bootstrap, routing, config, i18n |
| [data-layer.md](data-layer.md) | Touching services, models, HTTP, API calls |
| [new-eservice-guide.md](new-eservice-guide.md) | Adding or modifying an e-service wizard (the most common task) |
| [conventions.md](conventions.md) | Naming, path aliases, import rules, translation keys, gotchas |

Related material elsewhere in the repo:

- `README-structure.md` — full restructure proposal + import-boundary rationale
- `MIGRATION_PROGRESS.md` — restructure status (Phase 2 complete)
- `src/shared/components/stepper/docs/` — ConfigStepper component reference
- `docs/branching-strategy.md`, `docs/merge-strategy.md`, `docs/quality-checks.md` — git/PR governance
