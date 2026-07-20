import { createMutator } from '@nufs/server';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Iterate over all scheduled chores that are not fixed strategy and reassign them
 * based on current score/completion state.
 */
export const mutRedistributeChores = createMutator<WealldoStores, 'wealldo-project', void>(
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
