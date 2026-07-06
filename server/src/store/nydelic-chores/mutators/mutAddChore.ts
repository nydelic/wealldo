import { createMutator } from '@nufs/server';
import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutAddChoreArgs {
	/** The fully-formed chore definition to add. */
	chore: ChoreDefinition;
}

/**
 * Add a new chore definition to the household state.
 */
export const mutAddChore = createMutator<NydelicStores, 'nydelic-chores', MutAddChoreArgs>(
	({ stateDraft }, { chore }) => {
		stateDraft.choreDefinitions[chore.id] = chore;
	}
);
