import { createMutator } from '@nufs/server';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutLeaveProjectArgs {
	playerId: string;
}

/**
 * Removes a player from the project, cleans up chore assignee pools, and
 * reassigns any non-fixed chores orphaned by the departing player.
 */
export const mutLeaveProject = createMutator<WealldoStores, 'wealldo-project', MutLeaveProjectArgs>(
	({ stateDraft }, { playerId }) => {
		const nickname = stateDraft.player[playerId]?.displayName ?? 'Unknown User';
		delete stateDraft.player[playerId];

		const hasRemainingPlayers = Object.keys(stateDraft.player).length > 0;
		for (const chore of Object.values(stateDraft.choreDefinitions)) {
			if (chore.kind === 'scheduled') {
				if (chore.assigneePool && chore.assigneePool.includes(playerId)) {
					const remaining = chore.assigneePool.filter((id) => id !== playerId);
					chore.assigneePool = remaining.length > 0 ? remaining : null;
				}
				if (
					chore.assignee === playerId &&
					hasRemainingPlayers &&
					chore.schedulingStrategy !== 'fixed'
				) {
					chore.assignee = getNextAssigneeForChore(stateDraft, chore.id).playerId;
				}
			}
		}

		stateDraft.history.push({
			id: crypto.randomUUID(),
			kind: 'leave',
			playerId,
			nickname,
			timestamp: Date.now()
		});
	}
);
