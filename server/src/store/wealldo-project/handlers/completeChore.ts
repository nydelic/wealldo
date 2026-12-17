import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { Completion } from '$shared/store/wealldo-project/types/completion';
import { mutCompleteChore } from '../mutators/mutCompleteChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';
import { getOverdueDays } from '$shared/store/wealldo-project/aggregators/getOverdueStats';

export const completeChore = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'complete-chore'
>('complete-chore', async ({ validateCommand, commandData, mut, state, meta }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChore(commandData.choreId));

	const chore = state.current.choreDefinitions[commandData.choreId];
	const completedAt = Date.now();
	const dueAt = getNextDueDate(chore);
	const overdueDays =
		chore.kind === 'scheduled' && dueAt !== null
			? getOverdueDays(dueAt, completedAt, state.current.timezone)
			: null;

	const attributedAssigneeId =
		chore.kind !== 'scheduled'
			? null
			: commandData.attribution === 'self'
				? (userPlayerId as string)
				: chore.assignee;

	const completion: Completion = {
		id: uuid(),
		choreId: chore.id,
		choreName: chore.name,
		playerId: userPlayerId as string,
		pointsAwarded: chore.points,
		completedAt,
		assigneeId: attributedAssigneeId,
		overdueDays
	};

	mut(mutCompleteChore, { completion });
});
