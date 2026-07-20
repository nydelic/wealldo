import type { StoreState } from '../types/store-state';
import type { Player } from '../types/player';

/** A player paired with their id, for ranking displays. */
export interface LeaderboardEntry {
	playerId: string;
	player: Player;
}

/**
 * Players ranked by points, highest first. Ties keep insertion order.
 */
export function getLeaderboard(storeState: StoreState): LeaderboardEntry[] {
	return Object.entries(storeState.player)
		.map(([playerId, player]) => ({ playerId, player }))
		.sort((a, b) => b.player.points - a.player.points);
}
