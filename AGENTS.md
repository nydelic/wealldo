# Rune Rising Development Conventions

This guide defines the modern architecture, conventions, and workflows for the `nydelic` repository. This repository relies on the generic `@nufs` framework to provide multiplayer real-time store functionality.

## SKILLS

- [Store Type Explorer Skill](./.agents/skills/store-type-explorer/SKILL.md)
- [Generators Skill](./.agents/skills/generators/SKILL.md)
- [Handlers Skill](./.agents/skills/handlers/SKILL.md)
- [Mutators Skill](./.agents/skills/mutators/SKILL.md)
- [Validators Skill](./.agents/skills/validators/SKILL.md)
- [Aggregators Skill](./.agents/skills/aggregators/SKILL.md)

### Skill Invocation Policy

When working with store components (validators, mutators, handlers, etc.), you **MUST** read the corresponding skill (`SKILL.md`) first. These skills contain the authoritative conventions for building store logic on top of the `@nufs/server` framework. Do not use ad-hoc methods.

---

## Architecture Overview

`nydelic` is built in three layers, heavily leveraging external `@nufs` packages for heavy lifting.

1. **App (SvelteKit)**: The frontend. Uses `@nufs/client-svelte` to connect to stores, dispatch commands, and reactively render the `ObfuscatedState`.
2. **Server (Node.js)**: The backend. Uses `@nufs/server` to manage WebSocket connections, command queuing, and state persistence. This repository only defines the store-specific rules (handlers, mutators, etc.).
3. **Shared (TypeScript)**: Contains store schemas and types shared between App and Server, utilizing `@nufs/common` for base interfaces (like `Command`, `CommandId`, etc.).

### UI

- `app/src/lib/context/<store-id>/storeContext` (Initializes context via `@nufs/client-svelte`)
- `app/src/routes/<store-id>/[specific-store-uid]/+page.svelte` (The main store interface)

---

## Naming Conventions

- **Store IDs**: kebab-case (e.g., `'nydelic-chores'`).
- **Files**: camelCase for utilities (`playCard.ts`), PascalCase for Svelte components (`Card.svelte`).
- **Functions**: action-prefixed camelCase (`createCommandHandler()`, `getCardStrength()`).
- **Types**: PascalCase (`StoreState`, `ObfuscatedStoreState`).

### Path Aliases

Use standard aliases:

- `$server/*` -> `server/src/*`
- `$shared/*` -> `shared/src/*`

---

## Testing

- **App Unit Tests**: `Vitest` in `app/src/lib/**/__test__/`
- **App E2E**: `Playwright` in `app/tests/` (Uses a seeded database to simulate complete store flows).
- **Server/Shared**: `Vitest` co-located with files (`src/**/*.test.ts`).

To run:

```bash
pnpm test          # All tests
pnpm check         # Typecheck
pnpm lint --fix    # Auto-format
```

## Adding a New Store Type

1. Create a folder: `server/src/store/<new-store-type-id>/`.
2. Define types/schemas in `shared/src/store/<new-store-type-id>/`.
3. Register the store in `shared/src/store/generic-store.ts`.
4. Implement the logic using generators, handlers, mutators, validators, and aggregators (refer to Skills).
5. Wire them up in `server/src/store/handlersStores.ts`, `storeGenerationStores.ts`, etc.
6. Create the frontend routes in `app/src/routes/<new-store-type-id>/`.
