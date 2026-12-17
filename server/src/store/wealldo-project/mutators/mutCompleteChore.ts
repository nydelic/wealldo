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
 * update overdue stats on scheduled chores, and advance `anchorDate`.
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
	chore.completionsByAssignee[completion.playerId] =
		(chore.completionsByAssignee[completion.playerId] ?? 0) + 1;

	if (chore.kind === 'scheduled') {
		if (completion.assigneeId && Object.hasOwn(stateDraft.player, completion.assigneeId)) {
			const attributedPlayer = stateDraft.player[completion.assigneeId];
			attributedPlayer.overdueStats.completedChores += 1;
			attributedPlayer.overdueStats.totalOverdueDays += Math.max(0, completion.overdueDays ?? 0);
		}

		if (chore.schedulingStrategy !== 'fixed') {
			const nextAssignee = getNextAssigneeForChore(stateDraft, chore.id);
			chore.assignee = nextAssignee.playerId;
		}

		const referenceTime = Math.max(completion.completedAt, chore.anchorDate);
		chore.anchorDate = advanceToNextOccurrence(
			chore.anchorDate,
			chore.recurrence,
			referenceTime,
			stateDraft.timezone
		);
	}

	stateDraft.history.push({ ...completion, kind: 'completion' });
});
