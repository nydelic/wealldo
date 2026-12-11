import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { Completion } from '$shared/store/wealldo-project/types/completion';
import { mutCompleteChore } from '../mutators/mutCompleteChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { sendNotification } from '$server/notifications/sendNotification';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';
import { syncChoreReminders } from '../sideEffects/syncChoreReminders';

export const completeChore = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'complete-chore'
>('complete-chore', async ({ validateCommand, commandData, mut, state, meta }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExistingChore(commandData.choreId));

	const chore = state.current.choreDefinitions[commandData.choreId];

	const completion: Completion = {
		id: uuid(),
		choreId: chore.id,
		choreName: chore.name,
		playerId: userPlayerId as string,
		pointsAwarded: chore.points,
		completedAt: Date.now(),
		assigneeId: chore.kind === 'scheduled' ? chore.assignee : null,
		dueAt: getNextDueDate(chore)
	};

	mut(mutCompleteChore, { completion });
});
