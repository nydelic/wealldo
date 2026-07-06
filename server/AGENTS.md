# Server Architecture Conventions

The server in the `nydelic` repository is primarily a consumer of the `@nufs/server` framework. You do not need to manage queues, socket connections, or low-level event broadcasting.

## Core Responsibilities

Your role is to build the business rules for individual **stores**.

### Directory Structure

```
server/src/store/<store-id>/
├── aggregators/          # Pure functions that derive data from state
├── generators/           # Logic for creating initial store state
├── handlers/             # Command orchestrators (called by @nufs/server)
├── mutators/             # Pure functions to mutate the store state
└── validators/           # Precondition checks that run before handlers
```

### Store Primitives

1. **Validators**: Check if a move is legal. Return boolean or throw `CommandValidationError`.
2. **Handlers**: Orchestrate the flow. They are invoked directly by the `@nufs/server` engine when a valid command arrives.
3. **Mutators**: Apply changes to the draft state securely.
4. **Aggregators**: Helper functions to read or filter data from the state.

For specific implementation patterns of these primitives, refer to the `.agents/skills/*/SKILL.md` documents.

### Public State Bias

You MUST provide a `getObfuscatedStoreState` function for each store type. This function takes a raw `StoreState` and a `playerKey`, returning an `ObfuscatedStoreState` where all secret information (e.g., opponents' hands, face-down cards) is scrubbed. The `@nufs/server` engine uses this to prevent cheating before sending data to clients over WebSockets.
