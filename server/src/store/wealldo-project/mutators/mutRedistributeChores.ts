import { createMutator } from '@nufs/server';
import { getEligiblePlayerIds } from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
import { getNextAssigneeForChore } from '$shared/store/wealldo-project/aggregators/getNextAssigneeForChore';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import { v4 as uuid } from 'uuid';

export const mutRedistributeChores = createMutator<
	WealldoStores,
	'wealldo-project',
	{ actorId: string }
>(({ stateDraft }, { actorId }) => {
	const choresToRedistribute = [];

	// Pass 1: Clear existing assignments for the chores we're redistributing
	for (const choreId in stateDraft.choreDefinitions) {
		const chore = stateDraft.choreDefinitions[choreId];
		if (chore.kind === 'scheduled' && chore.schedulingStrategy !== 'fixed') {
			chore.assignee = ''; // Temporarily clear so they aren't counted as active
			choresToRedistribute.push(chore);
		}
	}

	// Assign most constrained pools first so household-wide chores balance around them
	choresToRedistribute.sort(
		(a, b) =>
			getEligiblePlayerIds(stateDraft, a.assigneePool).length -
			getEligiblePlayerIds(stateDraft, b.assigneePool).length
	);

	// Pass 2: Iteratively assign
	if (Object.keys(stateDraft.player).length > 0) {
		for (const chore of choresToRedistribute) {
			const nextAssignee = getNextAssigneeForChore(stateDraft, chore.id);
			chore.assignee = nextAssignee.playerId;
		}
	}

	stateDraft.history.push({
		id: uuid(),
		kind: 'redistribute-chores',
		playerId: actorId,
		timestamp: Date.now()
	});
});
