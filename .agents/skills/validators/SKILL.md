---
name: validators
description: 'Create and maintain store validators in server/src/store/<store-type-id>/validators.'
argument-hint: 'Store type id and validator action (create, review, refactor, or list)'
user-invocable: true
disable-model-invocation: false
---

# Validators Skill

## Purpose
Validators act as the firewall for your store. They check if a command is structurally valid and legally allowed by the current store rules. 

## Conventions
- Placed in `server/src/store/<store-type-id>/validators/`.
- Must use `createCommandValidator` from `@nufs/server` (or `@nufs/common`).
- The validator receives the command, state, and player info. It should throw a `CommandValidationError` if the move is illegal.
- **Never** mutate state in a validator. 

## Example
```typescript
import { createCommandValidator, CommandValidationError } from '@nufs/common';

export const isValidMove = createCommandValidator(({ state, command, playerKey }) => {
    if (state.turn !== playerKey) {
        throw new CommandValidationError('Not your turn');
    }
});
```
