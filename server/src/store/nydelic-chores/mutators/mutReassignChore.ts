import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutReassignChoreArgs {
	choreId: string;
	assigneeId: string;
}

export const mutReassignChore = createMutator<
	NydelicStores,
	'nydelic-chores',
	MutReassignChoreArgs
>(({ stateDraft }, { choreId, assigneeId }) => {
	const chore = stateDraft.choreDefinitions[choreId];
	if (chore?.kind === 'scheduled') {
		chore.assignee = assigneeId;
	}
});
