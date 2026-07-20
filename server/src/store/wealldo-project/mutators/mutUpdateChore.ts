import { createMutator } from '@nufs/server';
import type { StoreCommandMap } from '$shared/store/wealldo-project/types/store-command-map';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutUpdateChoreArgs {
	choreId: string;
	/** Partial set of editable fields to apply. */
	patch: StoreCommandMap['update-chore']['data']['patch'];
}

/**
 * Apply a partial update to an existing chore definition.
 */
export const mutUpdateChore = createMutator<WealldoStores, 'wealldo-project', MutUpdateChoreArgs>(
	({ stateDraft }, { choreId, patch }) => {
		const chore = stateDraft.choreDefinitions[choreId];
		if (!chore) {
			throw new Error(`Cannot update missing chore ${choreId}`);
		}
		Object.assign(chore, patch);
	}
);
