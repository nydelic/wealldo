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
function getLowestRankingPlayer(storeState: StoreState): LowestRankingPlayer {
	const players = Object.entries(storeState.player)
		.map(([playerId, player]) => ({ playerId, player }))
		.sort((a, b) => b.player.points - a.player.points);

	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine lowest ranking player');
	}

	return players[players.length - 1];
}

/**
 * Get the next assignee for a specific chore.
 * Prioritizes the player with the lowest completions for this chore.
 * If tied, falls back to the lowest ranking player (based on total points).
 */
export function getNextAssigneeForChore(storeState: StoreState, choreId?: string): LowestRankingPlayer {
	const chore = choreId ? storeState.choreDefinitions[choreId] : undefined;
	if (!chore) {
		return getLowestRankingPlayer(storeState);
	}

	const players = Object.entries(storeState.player).map(([playerId, player]) => ({ playerId, player }));
	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine next assignee');
	}

	const completionsByAssignee = chore.completionsByAssignee || {};

	players.sort((a, b) => {
		const aCompletions = completionsByAssignee[a.playerId] || 0;
		const bCompletions = completionsByAssignee[b.playerId] || 0;
		
		if (aCompletions !== bCompletions) {
			return bCompletions - aCompletions; // Sort descending, so lowest is at the end
		}
		
		// Fallback to points (lowest points at the end)
		return b.player.points - a.player.points;
	});

	return players[players.length - 1];
}
