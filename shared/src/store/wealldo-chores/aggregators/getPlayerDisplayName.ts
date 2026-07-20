import type { ObfuscatedStoreState } from '../types/obfuscated-store-state';
import type { StoreState } from '../types/store-state';

/**
 * Get the display name of a player by their ID, or "Unknown User" if the ID is not found in the store state.
 */
export function getPlayerDisplayName(
	playerId: string | null,
	storeState: StoreState | ObfuscatedStoreState
): string {
	if (!playerId) return 'Unknown User';
	const player = storeState.player[playerId];
	return player?.displayName ?? 'Unknown User';
}
