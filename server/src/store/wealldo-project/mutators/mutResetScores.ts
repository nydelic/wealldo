import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

interface MutResetScoresArgs {
	resetBy: string;
}

export const mutResetScores = createMutator<WealldoStores, 'wealldo-project', MutResetScoresArgs>(
	({ stateDraft }, { resetBy }) => {
		for (const playerId in stateDraft.player) {
			stateDraft.player[playerId].points = 0;
			stateDraft.player[playerId].overdueStats = { completedChores: 0, totalOverdueDays: 0 };
		}
		for (const choreId in stateDraft.choreDefinitions) {
			stateDraft.choreDefinitions[choreId].completionsByAssignee = {};
		}
		stateDraft.history.push({
			id: uuid(),
			kind: 'scores-reset',
			timestamp: Date.now(),
			resetBy
		});
	}
);
