import { createMutator } from '@nufs/server';
import { getLowestRankingPlayer } from '$shared/store/nydelic-chores/aggregators/getLowestRankingPlayer';
import type { Completion } from '$shared/store/nydelic-chores/types/completion';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutCompleteChoreArgs {
	/** The fully-formed completion record to append. */
	completion: Completion;
}

/**
 * Record a chore completion: append to history, award points to the player,
 * and update the chore's `lastCompletedAt` (which drives the next due date).
 */
export const mutCompleteChore = createMutator<
	NydelicStores,
	'nydelic-chores',
	MutCompleteChoreArgs
>(({ stateDraft }, { completion }) => {
	const chore = stateDraft.choreDefinitions[completion.choreId];
	if (!chore) {
		throw new Error(`Cannot complete missing chore ${completion.choreId}`);
	}
	const player = stateDraft.player[completion.playerId];
	if (!player) {
		throw new Error(`Cannot award points to missing player ${completion.playerId}`);
	}

	chore.lastCompletedAt = completion.completedAt;
	player.points += completion.pointsAwarded;

	const nextLowestRankingPlayer = getLowestRankingPlayer(stateDraft);
	chore.assignee = nextLowestRankingPlayer.playerId;

	stateDraft.history.push({ ...completion, kind: 'completion' });
});
