import { createMutator } from '@nufs/server';
import { getNextAssigneeForChore } from '$shared/store/nydelic-chores/aggregators/getNextAssigneeForChore';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

/**
 * Iterate over all scheduled chores that are not fixed strategy and reassign them
 * based on current score/completion state.
 */
export const mutRedistributeChores = createMutator<NydelicStores, 'nydelic-chores', void>(
	({ stateDraft }) => {
		for (const choreId in stateDraft.choreDefinitions) {
			const chore = stateDraft.choreDefinitions[choreId];
			if (chore.kind === 'scheduled' && chore.schedulingStrategy !== 'fixed') {
				const nextAssignee = getNextAssigneeForChore(stateDraft, chore.id);
				chore.assignee = nextAssignee.playerId;
			}
		}
	}
);
