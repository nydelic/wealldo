import { createMutator } from '@nufs/server';
import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutUpdateChoreArgs {
	choreId: string;
	/** Partial set of editable fields to apply. */
	patch: Partial<
		Pick<
			ChoreDefinition,
			| 'name'
			| 'description'
			| 'points'
			| 'listId'
			| 'recurrence'
			| 'anchorDate'
			| 'assignee'
			| 'checklist'
		>
	>;
}

/**
 * Apply a partial update to an existing chore definition.
 */
export const mutUpdateChore = createMutator<NydelicStores, 'nydelic-chores', MutUpdateChoreArgs>(
	({ stateDraft }, { choreId, patch }) => {
		const chore = stateDraft.choreDefinitions[choreId];
		if (!chore) {
			throw new Error(`Cannot update missing chore ${choreId}`);
		}
		Object.assign(chore, patch);
	}
);
