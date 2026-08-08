import { createMutator } from '@nufs/server';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import { advanceToNextOccurrence } from '$shared/store/wealldo-project/aggregators/getNextDueDate';
import type { Completion } from '$shared/store/wealldo-project/types/completion';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutCompleteChoreArgs {
	/** The fully-formed completion record to append. */
	completion: Completion;
}

/**
 * Record a chore completion: append to history, award points to the player,
 * and update the chore's `lastCompletedAt`. For scheduled chores, advance `anchorDate`.
 */
export const mutCompleteChore = createMutator<
	WealldoStores,
	'wealldo-project',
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

	if (chore.completionsByAssignee) {
		chore.completionsByAssignee[completion.playerId] =
			(chore.completionsByAssignee[completion.playerId] || 0) + 1;
	} else {
		chore.completionsByAssignee = { [completion.playerId]: 1 };
	}

	if (chore.kind === 'scheduled') {
		if (chore.schedulingStrategy !== 'fixed') {
			const nextAssignee = getNextAssigneeForChore(stateDraft, chore.id);
			chore.assignee = nextAssignee.playerId;
		}
		
		const referenceTime = Math.max(completion.completedAt, chore.anchorDate);
		chore.anchorDate = advanceToNextOccurrence(chore.anchorDate, chore.recurrence, referenceTime);
	}

	stateDraft.history.push({ ...completion, kind: 'completion' });
});
