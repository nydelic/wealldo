import { createMutator } from '@nufs/server';
import type { ChoreList } from '$shared/store/wealldo-project/types/chore-list';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutUpdateChoreListArgs {
	listId: string;
	/** Partial set of editable fields to apply. */
	patch: Partial<Pick<ChoreList, 'name' | 'description'>>;
}

/**
 * Apply a partial update to an existing chore list.
 */
export const mutUpdateChoreList = createMutator<
	WealldoStores,
	'wealldo-project',
	MutUpdateChoreListArgs
>(({ stateDraft }, { listId, patch }) => {
	const list = stateDraft.choreLists[listId];
	if (!list) {
		throw new Error(`Cannot update missing chore list ${listId}`);
	}
	Object.assign(list, patch);
});
