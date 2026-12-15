# Server Architecture Conventions

The server in the `wealldo` repository is primarily a consumer of the `@nufs/server` framework. You do not need to manage queues, socket connections, or low-level event broadcasting.

## Core Responsibilities

Your role is to build the business rules for individual **stores**.

### Directory Structure

```
server/src/store/
├── wealldo/
│   └── wealldo-control-map.ts      # Wires handlers, aggregators, auth & storage
├── hooks.ts                        # Store lifecycle hooks
└── <store-id>/
    ├── handlers.ts                 # Exports the command handler map
    ├── getObfuscatedStoreState.ts  # Projects member-safe ObfuscatedStoreState
    ├── metaBuilder.ts              # Authorizes membership and builds connection meta
    ├── handlers/                   # Command orchestrators (called by @nufs/server)
    ├── mutators/                   # Pure Immer functions to mutate store state
    ├── validators/                 # Precondition checks that run before handlers
    └── sideEffects/                # Async post-commit side effects (e.g., reminder sync)

shared/src/store/<store-id>/
├── aggregators/                    # Pure functions that derive data from state
├── generators/                     # Logic for creating initial store state
└── types/                          # Store state, command map & domain types
```

### Store Primitives

1. **Validators**: Check if a move is legal (`server/src/store/<store-id>/validators/`). Return boolean or throw `CommandValidationError`.
2. **Handlers**: Orchestrate the flow (`server/src/store/<store-id>/handlers/`). They are invoked directly by the `@nufs/server` engine when a valid command arrives.
3. **Mutators**: Apply changes to the draft state securely (`server/src/store/<store-id>/mutators/`).
4. **Aggregators**: Shared helper functions (`shared/src/store/<store-id>/aggregators/`) to read or derive data from the state.

For specific implementation patterns of these primitives, refer to the `.agents/skills/*/SKILL.md` documents.

### Public State & Household Authorization

You MUST provide a `getObfuscatedStoreState` function for each store type. This function takes a raw `StoreState` and connection context, returning an `ObfuscatedStoreState` safe to expose to the connected household member over WebSockets — paired with WebSocket token and household membership authorization in `wealldo-control-map.ts` and `metaBuilder.ts`.

### Environment & Migrations

- Runtime configuration is resolved in `server/src/env.ts` (`getServerEnv()` / `resolveServerEnv()`), supporting unified production env vars (`DATABASE_URL`, `JWT_SECRET`, `SERVER_HOST`, `SERVER_PORT`, `VAPID_*`) as well as `VITE_*` fallbacks for local `vite-node` development.
- `server/src/migrate.ts` bundles via `server/vite.config.ts` into `server/dist/migrate.js` for automatic Kysely database migrations on Docker container startup.
