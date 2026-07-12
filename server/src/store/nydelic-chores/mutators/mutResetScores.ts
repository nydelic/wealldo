import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import { v4 as uuid } from 'uuid';

interface MutResetScoresArgs {
	resetBy: string;
}

export const mutResetScores = createMutator<
	NydelicStores,
	'nydelic-chores',
	MutResetScoresArgs
>(({ stateDraft }, { resetBy }) => {
	for (const playerId in stateDraft.player) {
		stateDraft.player[playerId].points = 0;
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
});
