import { createMutator } from '@nufs/server';
import type { ChoreDefinition } from '$shared/store/wealldo-project/types/chore-definition';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutAddChoreArgs {
	/** The fully-formed chore definition to add. */
	chore: ChoreDefinition;
}

/**
 * Add a new chore definition to the household state.
 */
export const mutAddChore = createMutator<WealldoStores, 'wealldo-project', MutAddChoreArgs>(
	({ stateDraft }, { chore }) => {
		stateDraft.choreDefinitions[chore.id] = chore;
	}
);
