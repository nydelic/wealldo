import { createMutator } from '@nufs/server';
import type { ChoreList } from '$shared/store/wealldo-project/types/chore-list';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutAddChoreListArgs {
	/** The fully-formed chore list to add. */
	list: ChoreList;
}

/**
 * Add a new chore list to the household state.
 */
export const mutAddChoreList = createMutator<WealldoStores, 'wealldo-project', MutAddChoreListArgs>(
	({ stateDraft }, { list }) => {
		stateDraft.choreLists[list.id] = list;
	}
);
