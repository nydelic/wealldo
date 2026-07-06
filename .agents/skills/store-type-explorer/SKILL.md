---
name: store-type-explorer
description: 'Explore available store types and trace where each store type is registered, including store state and command map definitions.'
argument-hint: 'What to explore (list store types, inspect one store type, or trace command/state maps)'
user-invocable: true
disable-model-invocation: false
---

# Store Type Explorer Skill

## Purpose
Use this skill to discover how stores are wired into the application and where their type definitions live within the `nydelic` repository. 

## Registration Points

When looking for an existing store or registering a new one, check these canonical locations:
- **Type Registry**: `shared/src/store/generic-store.ts` (This is where `Stores` is defined via `@nufs/common`)
- **Generators**: `server/src/store/storeGenerationStores.ts`
- **Handlers**: `server/src/store/handlersStores.ts`
- **Queue/Metadata**: `server/src/store/queueStores.ts`
- **Aggregators**: `server/src/store/aggregatorsStores.ts`

## Folder Structure

The actual implementation of a store lives in:
- Backend: `server/src/store/<store-type-id>/`
- Shared Types: `shared/src/store/<store-type-id>/`
- Frontend: `app/src/routes/<store-type-id>/`
