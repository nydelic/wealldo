import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

interface MutRescheduleChoreArgs {
	choreId: string;
	nextDueDate: number;
}

export const mutRescheduleChore = createMutator<
	WealldoStores,
	'wealldo-project',
	MutRescheduleChoreArgs
>(({ stateDraft }, { choreId, nextDueDate }) => {
	const chore = stateDraft.choreDefinitions[choreId];
	if (chore?.kind === 'scheduled') {
		chore.overriddenNextDueDate = nextDueDate;
	}
});
