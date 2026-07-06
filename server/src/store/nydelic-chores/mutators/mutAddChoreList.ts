import { createMutator } from '@nufs/server';
import type { ChoreList } from '$shared/store/nydelic-chores/types/chore-list';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutAddChoreListArgs {
	/** The fully-formed chore list to add. */
	list: ChoreList;
}

/**
 * Add a new chore list to the household state.
 */
export const mutAddChoreList = createMutator<NydelicStores, 'nydelic-chores', MutAddChoreListArgs>(
	({ stateDraft }, { list }) => {
		stateDraft.choreLists[list.id] = list;
	}
);
