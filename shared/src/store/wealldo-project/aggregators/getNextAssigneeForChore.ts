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
		.sort((a, b) => {
			const aTotalPoints =
				a.player.points + getActiveAssignmentPointsForPlayer(storeState, a.playerId);
			const bTotalPoints =
				b.player.points + getActiveAssignmentPointsForPlayer(storeState, b.playerId);

			if (aTotalPoints !== bTotalPoints) {
				return bTotalPoints - aTotalPoints;
			}
			// Tie break with active assignments
			const aActive = getActiveAssignmentCountForPlayer(storeState, a.playerId);
			const bActive = getActiveAssignmentCountForPlayer(storeState, b.playerId);
			return bActive - aActive;
		});

	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine lowest ranking player');
	}

	return players[players.length - 1];
}

/**
 * Returns the number of scheduled chores currently assigned to a player.
 */
export function getActiveAssignmentCountForPlayer(
	storeState: StoreState,
	playerId: string
): number {
	return Object.values(storeState.choreDefinitions).filter(
		(chore) => chore.kind === 'scheduled' && chore.assignee === playerId
	).length;
}

/**
 * Returns the sum of points of all scheduled chores currently assigned to a player.
 */
export function getActiveAssignmentPointsForPlayer(
	storeState: StoreState,
	playerId: string
): number {
	return Object.values(storeState.choreDefinitions)
		.filter((chore) => chore.kind === 'scheduled' && chore.assignee === playerId)
		.reduce((sum, chore) => sum + chore.points, 0);
}

/**
 * Get the next assignee for a specific chore.
 * Prioritizes the player with the lowest completions for this chore.
 * If tied, falls back to the lowest ranking player (based on total points).
 */
export function getNextAssigneeForChore(
	storeState: StoreState,
	choreId?: string,
	strategy: 'balanced' | 'score_only' | 'fixed' = 'balanced'
): LowestRankingPlayer {
	const chore = choreId ? storeState.choreDefinitions[choreId] : undefined;
	if (!chore) {
		return getLowestRankingPlayer(storeState);
	}

	if (chore.kind === 'scheduled') {
		strategy = chore.schedulingStrategy || strategy;
	}

	const players = Object.entries(storeState.player).map(([playerId, player]) => ({
		playerId,
		player
	}));
	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine next assignee');
	}

	const completionsByAssignee = chore.completionsByAssignee || {};

	players.sort((a, b) => {
		if (strategy === 'balanced') {
			const aCompletions = completionsByAssignee[a.playerId] || 0;
			const bCompletions = completionsByAssignee[b.playerId] || 0;

			if (aCompletions !== bCompletions) {
				return bCompletions - aCompletions; // Sort descending, so lowest is at the end
			}
		}

		// Fallback to points (lowest points at the end)
		const aTotalPoints =
			a.player.points + getActiveAssignmentPointsForPlayer(storeState, a.playerId);
		const bTotalPoints =
			b.player.points + getActiveAssignmentPointsForPlayer(storeState, b.playerId);

		if (aTotalPoints !== bTotalPoints) {
			return bTotalPoints - aTotalPoints;
		}

		// Tie break with active assignments
		const aActive = getActiveAssignmentCountForPlayer(storeState, a.playerId);
		const bActive = getActiveAssignmentCountForPlayer(storeState, b.playerId);
		return bActive - aActive;
	});

	return players[players.length - 1];
}
