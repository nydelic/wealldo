---
name: handlers
description: 'Implement and review store command handlers in server/src/store/<store-type-id>/handlers.'
argument-hint: 'Store type id and handler action (create, review, refactor, or list)'
user-invocable: true
disable-model-invocation: false
---

# Handlers Skill

## Purpose
Handlers orchestrate store logic. When a user submits a command, `@nufs/server` executes the appropriate handler. 

## Conventions
- Handlers should be placed in `server/src/store/<store-type-id>/handlers/`.
- Use the `createCommandHandler` factory provided by `@nufs/server` (or exported via `@nufs/common` depending on framework mapping).
- Handlers themselves should **not** contain massive if/else blocks for validating state. Use `validators` for that.
- Handlers should **not** mutate state manually. Use `mutators`.

## Example
```typescript
import { createCommandHandler } from '@nufs/server'; // Or appropriate package
import { isValidMove } from '../validators/isValidMove';
import { mutMakeMove } from '../mutators/mutMakeMove';

export const handleMakeMove = createCommandHandler({
    commandType: 'make-move',
    validator: isValidMove,
    handler: async ({ draft, command }) => {
        // Orchestrate logic here
        mutMakeMove(draft, command.payload);
        return { success: true };
    }
});
```

Keep your handlers thin, readable, and orchestrative.
