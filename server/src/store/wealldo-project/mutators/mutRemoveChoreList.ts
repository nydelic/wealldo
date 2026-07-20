import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutRemoveChoreListArgs {
	listId: string;
}

/**
 * Remove a chore list. Any chores that belonged to it become ungrouped
 * (their `listId` is reset to `null`).
 */
export const mutRemoveChoreList = createMutator<
	WealldoStores,
	'wealldo-project',
	MutRemoveChoreListArgs
>(({ stateDraft }, { listId }) => {
	delete stateDraft.choreLists[listId];
	for (const chore of Object.values(stateDraft.choreDefinitions)) {
		if (chore.listId === listId) {
			chore.listId = null;
		}
	}
});
