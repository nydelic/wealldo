import type { ObfuscatedStoreState } from '../types/obfuscated-store-state';
import type { StoreState } from '../types/store-state';

/**
 * Resolve the in-store `playerId` for a given platform `userId`.
 *
 * @throws If no player in the store maps to the provided user id.
 */
function getPlayerIdFromUser(userId: string, storeState: StoreState | ObfuscatedStoreState): string | null {
	const foundPlayerId = Object.entries(storeState.player).find(
		([, player]) => player.user === userId
	)?.[0];
	return foundPlayerId || null;
}

export default getPlayerIdFromUser;
