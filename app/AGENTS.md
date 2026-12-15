# SvelteKit App Conventions

The `app` directory contains the frontend for `wealldo`, built with Svelte 5 and SvelteKit.

## Core Setup

The application communicates with the backend via the `@nufs/client-svelte` package, which abstracts away the WebSocket (`ws`) event handling, store synchronization, and networking.

### Svelte MCP Tools

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation.

**Important Tools:**

- **list-sections**: Discover all available Svelte documentation sections.
- **get-documentation**: Fetch detailed documentation.
- **svelte-autofixer**: Analyzes Svelte code and returns issues/suggestions. You MUST use this tool whenever writing Svelte code before sending it to the user.
- **playground-link**: Generate a REPL for user testing.

## Interacting with Stores

To interact with a store from the frontend:

1. **Context Initialization**: The store's context is set up in `src/lib/context/wealldo-project/storeContext.ts` (`initStoreCtx`, `getStoreCtx`) using `@nufs/client-svelte`, and mounted via `src/lib/components/wealldo-project/StoreContext.svelte`.
2. **Accessing State**: Components within authenticated store routes under `src/routes/(authed)/(storecontext)/` (e.g., `chores/`, `finances/`) read `obfuscatedState` safely from context.
3. **Dispatching Commands**: Components dispatch commands (actions) via the utilities provided by the store context, rather than emitting raw WebSocket messages.

## Server Communication (Remote Functions Only)

When creating endpoints for data fetching or form submissions, you **MUST** use the custom remote functions (`query` and `form` from `$app/server`) and place them in files ending with `.remote.ts` next to the route or feature components.

**Do NOT use `+page.server.ts` or `+server.ts` for data loading or form actions** — `+layout.server.ts` and `+page.server.ts` are reserved for auth/session redirect guards.

**Examples of Remote Functions:**

- **Queries** (Data Fetching):
  Use the `query` wrapper. Example:

```typescript
import { getRequestEvent, query } from '$app/server';
import { z } from 'zod';

export const getActiveStores = query(
	z.object({ storeType: z.string().optional() }).optional(),
	async ({ storeType } = {}) => {
		const { cookies } = getRequestEvent();
		// Implement data fetching logic...
		return [];
	}
);
```

- **Forms** (Mutations/Actions):
  Use the `form` wrapper. Example:

```typescript
import { form, getRequestEvent } from '$app/server';
import { z } from 'zod';
import { redirect } from '@sveltejs/kit';

export const createStore = form(z.object({ name: z.string().min(1) }), async ({ name }) => {
	const { cookies } = getRequestEvent();
	// Implement mutation logic...
	redirect(303, '/success');
});
```

## Runtime Environment Variables

All public and private environment variables are declared in `src/env.ts` using `defineEnvVars` from `@sveltejs/kit/env`, and imported via `$app/env/public` or `$app/env/private` so Docker image builds remain environment-agnostic.
