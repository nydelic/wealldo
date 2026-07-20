import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutRemoveChoreArgs {
	choreId: string;
}

/**
 * Remove a chore definition from the household state. Completion history is
 * intentionally preserved (it denormalizes the chore name).
 */
export const mutRemoveChore = createMutator<WealldoStores, 'wealldo-project', MutRemoveChoreArgs>(
	({ stateDraft }, { choreId }) => {
		delete stateDraft.choreDefinitions[choreId];
	}
);
