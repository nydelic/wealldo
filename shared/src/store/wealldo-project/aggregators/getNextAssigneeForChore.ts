import type { StoreState } from '../types/store-state';
import type { Player } from '../types/player';
import { getEligiblePlayerIds } from './getEligiblePlayerIds';

/** A player paired with their id, for displays. */
export interface LowestRankingPlayer {
	playerId: string;
	player: Player;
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
 * Restricts candidates to `assigneePool` (or `chore.assigneePool`) when configured.
 * Prioritizes the eligible player with the lowest completions for this chore,
 * falling back to the lowest total points (earned + active) and active count.
 */
export function getNextAssigneeForChore(
	storeState: StoreState,
	choreId?: string,
	strategy: 'balanced' | 'score_only' | 'fixed' = 'balanced',
	assigneePool?: string[] | null
): LowestRankingPlayer {
	const chore = choreId ? storeState.choreDefinitions[choreId] : undefined;

	if (chore?.kind === 'scheduled') {
		strategy = chore.schedulingStrategy || strategy;
	}

	const effectivePool =
		assigneePool !== undefined
			? assigneePool
			: chore?.kind === 'scheduled'
				? chore.assigneePool
				: null;

	const eligiblePlayerIds = getEligiblePlayerIds(storeState, effectivePool);
	const players = eligiblePlayerIds.map((playerId) => ({
		playerId,
		player: storeState.player[playerId]
	}));
	if (players.length === 0) {
		throw new Error('No players found in store state - cannot determine next assignee');
	}

	const completionsByAssignee = chore?.completionsByAssignee || {};

	players.sort((a, b) => {
		if (chore && strategy === 'balanced') {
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
