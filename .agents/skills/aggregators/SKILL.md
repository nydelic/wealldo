---
name: aggregators
description: 'Create and maintain store aggregators in server/src/store/<store-type-id>/aggregators.'
argument-hint: 'Store type id and aggregator command (create, review, refactor, or list)'
user-invocable: true
disable-model-invocation: false
---

# Aggregators Skill

## Purpose

Aggregators compute derived data from the store state. They are pure, read-only functions.

## Conventions

- Placed in `server/src/store/<store-type-id>/aggregators/` or `shared/src/store/<store-type-id>/aggregators/`.
- Function names should start with `get`, e.g., `getPlayerCards`.
- Do not mutate the state inside an aggregator.
- Use these functions inside handlers or components to avoid writing the same filtering/calculation logic twice.

## Example

```typescript
export const getPlayerCards = (state: StoreState, playerKey: string) => {
	return state.cards.filter((c) => c.owner === playerKey);
};
```
