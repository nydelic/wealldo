---
name: mutators
description: 'Create and maintain store mutators in server/src/store/<store-type-id>/mutators.'
argument-hint: 'Store type id and mutator action (create, review, refactor, or list)'
user-invocable: true
disable-model-invocation: false
---

# Mutators Skill

## Purpose
Mutators are responsible for directly changing the `StoreState`. They ensure changes are predictable and centralized.

## Conventions
- Placed in `server/src/store/<store-type-id>/mutators/`.
- Function names should start with `mut`, for example `mutPlayCard`.
- Mutators take the `draft` state (provided by the Immer wrapper or similar from the `@nufs` framework) and directly mutate it.
- Mutators should **never** throw errors. Error throwing belongs in validators.

## Example
```typescript
export const mutPlayCard = (draft: StateDraft, cardId: string) => {
    // Pure mutation logic
    draft.activeCards.push(cardId);
};
```
