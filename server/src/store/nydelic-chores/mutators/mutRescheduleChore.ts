import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';

interface MutRescheduleChoreArgs {
	choreId: string;
	nextDueDate: number;
}

export const mutRescheduleChore = createMutator<
	NydelicStores,
	'nydelic-chores',
	MutRescheduleChoreArgs
>(({ stateDraft }, { choreId, nextDueDate }) => {
	const chore = stateDraft.choreDefinitions[choreId];
	if (chore?.kind === 'scheduled') {
		chore.overriddenNextDueDate = nextDueDate;
	}
});
