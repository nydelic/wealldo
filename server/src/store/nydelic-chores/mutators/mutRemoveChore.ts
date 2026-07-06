import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutRemoveChoreArgs {
	choreId: string;
}

/**
 * Remove a chore definition from the household state. Completion history is
 * intentionally preserved (it denormalizes the chore name).
 */
export const mutRemoveChore = createMutator<NydelicStores, 'nydelic-chores', MutRemoveChoreArgs>(
	({ stateDraft }, { choreId }) => {
		delete stateDraft.choreDefinitions[choreId];
	}
);
