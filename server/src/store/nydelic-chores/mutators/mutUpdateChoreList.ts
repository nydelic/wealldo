import { createMutator } from '@nufs/server';
import type { ChoreList } from '$shared/store/nydelic-chores/types/chore-list';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutUpdateChoreListArgs {
	listId: string;
	/** Partial set of editable fields to apply. */
	patch: Partial<Pick<ChoreList, 'name' | 'description'>>;
}

/**
 * Apply a partial update to an existing chore list.
 */
export const mutUpdateChoreList = createMutator<
	NydelicStores,
	'nydelic-chores',
	MutUpdateChoreListArgs
>(({ stateDraft }, { listId, patch }) => {
	const list = stateDraft.choreLists[listId];
	if (!list) {
		throw new Error(`Cannot update missing chore list ${listId}`);
	}
	Object.assign(list, patch);
});
