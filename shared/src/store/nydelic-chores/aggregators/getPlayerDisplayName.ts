import type { StoreState } from '../types/store-state';

/**
 * Get the display name of a player by their ID, or "Unknown Player" if the ID is not found in the store state.
 */
export function getPlayerDisplayName(playerId: string, storeState: StoreState): string {
	const player = storeState.player[playerId];
	return player ? player.displayName : 'Unknown Player';
}
