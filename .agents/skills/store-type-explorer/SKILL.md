---
name: store-type-explorer
description: 'Explore available store types and trace where each store type is registered, including store state and command map definitions.'
argument-hint: 'What to explore (list store types, inspect one store type, or trace command/state maps)'
user-invocable: true
disable-model-invocation: false
---

# Store Type Explorer Skill

## Purpose

Use this skill to discover how stores are wired into the application and where their type definitions live within the `wealldo` repository.

## Registration Points

When looking for an existing store or registering a new one, check these canonical locations:

- **Type Registry**: `shared/src/store/wealldo-store-map.ts` (`WealldoStores` defined via `ValidateStores` from `@nufs/common`)
- **Store Control Map (Handlers, Aggregators, Auth, Storage)**: `server/src/store/wealldo/wealldo-control-map.ts` (`wealldoStoreControlMap`)
- **Store Handlers**: `server/src/store/<store-type-id>/handlers.ts`
- **Metadata & Obfuscation**: `server/src/store/<store-type-id>/metaBuilder.ts` and `server/src/store/<store-type-id>/getObfuscatedStoreState.ts`
- **Lifecycle Hooks**: `server/src/store/hooks.ts`

## Folder Structure

The actual implementation of a store lives in:

- Backend: `server/src/store/<store-type-id>/` (`handlers/`, `mutators/`, `validators/`, `sideEffects/`)
- Shared Types, Aggregators & Generators: `shared/src/store/<store-type-id>/` (`types/`, `aggregators/`, `generators/`)
- Frontend: `app/src/lib/context/<store-type-id>/storeContext.ts`, `app/src/lib/components/<store-type-id>/StoreContext.svelte`, and `app/src/routes/(authed)/(storecontext)/`
