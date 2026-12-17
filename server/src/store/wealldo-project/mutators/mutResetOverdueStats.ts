import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

interface MutResetOverdueStatsArgs {
	resetBy: string;
}

export const mutResetOverdueStats = createMutator<
	WealldoStores,
	'wealldo-project',
	MutResetOverdueStatsArgs
>(({ stateDraft }, { resetBy }) => {
	for (const playerId in stateDraft.player) {
		stateDraft.player[playerId].overdueStats = { completedChores: 0, totalOverdueDays: 0 };
	}
	stateDraft.history.push({
		id: uuid(),
		kind: 'overdue-stats-reset',
		timestamp: Date.now(),
		resetBy
	});
});
