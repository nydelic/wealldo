import type { StoreState } from '../types/store-state';
import type { Player } from '../types/player';

/** A player paired with their id, for displays. */
export interface LowestRankingPlayer {
	playerId: string;
	player: Player;
}

/**
 * Get the player with the lowest points in the household. Ties keep insertion order.
 */
export function getLowestRankingPlayer(storeState: StoreState): LowestRankingPlayer {
	const players = Object.entries(storeState.player)
		.map(([playerId, player]) => ({ playerId, player }))
		.sort((a, b) => b.player.points - a.player.points);

	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine lowest ranking player');
	}

	return players[players.length - 1];
}
