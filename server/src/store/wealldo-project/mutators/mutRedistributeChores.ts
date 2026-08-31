import { createMutator } from '@nufs/server';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

/**
 * Iterate over all scheduled chores that are not fixed strategy and reassign them
 * based on current score/completion state.
 */
export const mutRedistributeChores = createMutator<WealldoStores, 'wealldo-project', void>(
	({ stateDraft }) => {
		const choresToRedistribute = [];

		// Pass 1: Clear existing assignments for the chores we're redistributing
		for (const choreId in stateDraft.choreDefinitions) {
			const chore = stateDraft.choreDefinitions[choreId];
			if (chore.kind === 'scheduled' && chore.schedulingStrategy !== 'fixed') {
				chore.assignee = ''; // Temporarily clear so they aren't counted as active
				choresToRedistribute.push(chore);
			}
		}

		// Pass 2: Iteratively assign
		for (const chore of choresToRedistribute) {
			const nextAssignee = getNextAssigneeForChore(stateDraft, chore.id);
			chore.assignee = nextAssignee.playerId;
		}
	}
);
