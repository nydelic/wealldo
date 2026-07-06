# SvelteKit App Conventions

The `app` directory contains the frontend for `nydelic`, built with Svelte 5 and SvelteKit.

## Core Setup

The application communicates with the backend via the `@nufs/client-svelte` package, which abstracts away the Socket.IO event handling, store synchronization, and networking.

### Svelte MCP Tools

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation.

**Important Tools:**

- **list-sections**: Discover all available Svelte documentation sections.
- **get-documentation**: Fetch detailed documentation.
- **svelte-autofixer**: Analyzes Svelte code and returns issues/suggestions. You MUST use this tool whenever writing Svelte code before sending it to the user.
- **playground-link**: Generate a REPL for user testing.

## Interacting with Stores

To interact with a store from the frontend:

1. **Context Initialization**: The store's context is typically set up in `src/lib/context/<store-id>/storeContext`. This uses `@nufs/client-svelte` context utilities to expose a reactive store state.
2. **Accessing State**: Components within the store route (e.g., `src/routes/<store-id>/[specific-store-uid]/+page.svelte`) can read the `obfuscatedState` safely.
3. **Dispatching Commands**: Components should dispatch commands (actions) via the utilities provided by the store context, rather than emitting raw socket events.
