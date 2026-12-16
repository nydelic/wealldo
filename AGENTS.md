# Wealldo Development Conventions

This guide defines the modern architecture, conventions, and workflows for the `wealldo` repository. This repository relies on the generic `@nufs` framework to provide multiplayer real-time store functionality.

## Context-Specific Agent Rules

When working within specific subdirectories, you **MUST** read and follow their respective `AGENTS.md` files:

- **App (Frontend)**: If modifying files in `/app`, you MUST read and follow `app/AGENTS.md`.
- **Server (Backend)**: If modifying files in `/server`, you MUST read and follow `server/AGENTS.md`.

## SKILLS

- [Store Type Explorer Skill](./.agents/skills/store-type-explorer/SKILL.md)
- [Handlers Skill](./.agents/skills/handlers/SKILL.md)
- [Mutators Skill](./.agents/skills/mutators/SKILL.md)
- [Validators Skill](./.agents/skills/validators/SKILL.md)
- [Aggregators Skill](./.agents/skills/aggregators/SKILL.md)

### Skill Invocation Policy

When working with store components (validators, mutators, handlers, etc.), you **MUST** read the corresponding skill (`SKILL.md`) first. These skills contain the authoritative conventions for building store logic on top of the `@nufs/server` framework. Do not use ad-hoc methods.

---

## Package Manager (IMPORTANT)

- This project strictly uses `pnpm`.
- **DO NOT** use `npm`, `npx`, `yarn`, or any other package manager.
- If you need to execute a binary from `node_modules`, use `pnpm exec` or `pnpx`.

---

## Strict TypeScript Rules (VERY IMPORTANT)

- **No `any` or `as unknown as`**: You are strictly forbidden from using `any` or `as unknown as Type` anywhere in the codebase.
- The ONLY exception to this rule is when writing tests and mocking dependencies.
- Types must be strictly defined and inferred correctly.

---

## Testing & Quality Assurance

- **Keep Tests Updated**: Whenever you add new features or make changes to existing code, you MUST update or add the corresponding tests (Unit, E2E, etc.) to reflect those changes.
- **Run Checks on Completion**: Once your code changes are done, you MUST run the lint, format, and typecheck commands to ensure the codebase remains clean.
- **No `.env` Files Needed for Checks/Tests**: `pnpm check` works without `.env`, and `pnpm test` automatically loads `app/.env.test` via Vite's test mode (e.g., in fresh clones or git worktrees). Do not create untracked `.env` files just to run checks or unit tests.
- **Auto-Resolved E2E Dependencies**: `pnpm test:e2e` resolves Postgres and Mailpit in priority order: explicit `process.env` > local `app/.env` > reachable `localhost:5433` / `localhost:1025` (local `docker compose up`) > reachable sibling containers `wealldo-db:5432` / `mailpit:1025` (sandboxes/CI). Do **not** run `docker compose up` if Postgres/Mailpit are already reachable.

```bash
pnpm test                              # Unit tests (non-interactive; use `pnpm --filter <pkg> test:watch` for watch mode)
node --test docker/entrypoint.test.mjs # Docker entrypoint helper unit tests
pnpm test:e2e                          # Playwright E2E tests (auto-discovers Postgres & Mailpit)
pnpm check                             # Typecheck with TypeScript 7.1 (`tsc -b` + `svelte-check` via `@sveltejs/ts-content-mapper`)
pnpm lint                              # Format check (`oxfmt --check`) + type-aware lint (`oxlint --type-aware` + `@rsvelte/cli`)
pnpm format                            # Auto-format with `oxfmt`
```

---

## Architecture Overview

`wealldo` is built in three layers, heavily leveraging external `@nufs` packages for heavy lifting.

1. **App (SvelteKit)**: The frontend. Uses `@nufs/client-svelte` to connect to stores, dispatch commands, and reactively render the `ObfuscatedState`.
2. **Server (Node.js)**: The backend. Uses `@nufs/server` to manage WebSocket connections, command queuing, and state persistence. This repository only defines the store-specific rules (handlers, mutators, etc.).
3. **Shared (TypeScript)**: Contains store schemas and types shared between App and Server, utilizing `@nufs/common` for base interfaces (like `Command`, `CommandId`, etc.).

### UI

- `app/src/lib/context/<store-id>/storeContext.ts` (Initializes context via `@nufs/client-svelte`)
- `app/src/lib/components/<store-id>/StoreContext.svelte` (Mounts the WebSocket store connection)
- `app/src/routes/(authed)/(storecontext)/` (Authenticated household views such as `chores/` and `finances/`)

### Docker & Runtime

- Production ships as a unified container ([Dockerfile](./Dockerfile), [compose.prod.yaml](./compose.prod.yaml)) launched via [docker/entrypoint.mjs](./docker/entrypoint.mjs).
- `docker/entrypoint.mjs` runs programmatic Kysely migrations (`server/dist/migrate.js`), starts the internal WebSocket server on `127.0.0.1:3033` (`SERVER_HOST`/`SERVER_PORT`), serves the SvelteKit Node app on `:3000`, exposes `/healthz`, and proxies WebSocket HTTP `upgrade` requests to `127.0.0.1:3033`.
- Runtime env vars are defined in `app/src/env.ts` (`$app/env/public` & `$app/env/private`) and resolved in `server/src/env.ts` (supporting both unified production vars and `VITE_*` local `vite-node` dev vars).

---

## Naming Conventions

- **Store IDs**: kebab-case (e.g., `'wealldo-project'`).
- **Files**: camelCase for utilities (`completeChore.ts`), PascalCase for Svelte components (`ChoreBoard.svelte`).
- **Functions**: action-prefixed camelCase (`createCommandHandler()`, `getNextDueDate()`).
- **Types**: PascalCase (`StoreState`, `ObfuscatedStoreState`).

### Path Aliases

Use standard aliases:

- `$server/*` -> `server/src/*`
- `$shared/*` -> `shared/src/*`

---

## Adding a New Store Type

1. Define types, aggregators, and generators in `shared/src/store/<new-store-type-id>/` (`types/`, `aggregators/`, `generators/`).
2. Register the store type in `shared/src/store/wealldo-store-map.ts`.
3. Implement backend logic in `server/src/store/<new-store-type-id>/` (`handlers/`, `mutators/`, `validators/`, `sideEffects/`, `handlers.ts`, `getObfuscatedStoreState.ts`, `metaBuilder.ts`) following the Skills.
4. Wire it into `server/src/store/wealldo/wealldo-control-map.ts` (and `server/src/store/hooks.ts` if lifecycle hooks are needed).
5. Create frontend store context in `app/src/lib/context/<new-store-type-id>/storeContext.ts` and routes under `app/src/routes/(authed)/(storecontext)/`.
