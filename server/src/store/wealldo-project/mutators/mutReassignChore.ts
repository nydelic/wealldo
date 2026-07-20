import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutReassignChoreArgs {
	choreId: string;
	assigneeId: string;
}

export const mutReassignChore = createMutator<
	WealldoStores,
	'wealldo-project',
	MutReassignChoreArgs
>(({ stateDraft }, { choreId, assigneeId }) => {
	const chore = stateDraft.choreDefinitions[choreId];
	if (chore?.kind === 'scheduled') {
		chore.assignee = assigneeId;
	}
});
