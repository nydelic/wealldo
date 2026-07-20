import type { StoreState } from './store-state';

/**
 * Per-player view of the chores state.
 *
 * Chores contain no hidden information, so the obfuscated state is identical to
 * the full {@link StoreState}. The alias is kept for engine symmetry and so a
 * future hidden-information feature can narrow it without breaking callers.
 */
export type ObfuscatedStoreState = StoreState;
