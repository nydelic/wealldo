import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { Completion } from '$shared/store/nydelic-chores/types/completion';
import { mutCompleteChore } from '../mutators/mutCompleteChore';
import { isExistingChore } from '../validators/isExistingChore';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { sendNotification } from '$server/notifications/sendNotification';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { syncChoreReminders } from '../sideEffects/syncChoreReminders';

export const completeChore = createCommandHandler<
	NydelicStores,
	'nydelic-chores',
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
		assigneeId: chore.assignee
	};

	mut(mutCompleteChore, { completion });

	// side effect, but has no effect on storestate so wedontcare :)
	try {
		const completedUserName = state.current.player[userPlayerId as string].displayName;
		
		for (const [pId, player] of Object.entries(state.current.player)) {
			if (pId !== userPlayerId) {
				sendNotification(
					player.user, 
					'✅ Chore Completed', 
					`${completedUserName} just completed "${chore.name}"!`
				);
			}
		}

		await syncChoreReminders(meta.storeId, chore.id, state.current);
	} catch (error) {
		console.error('Failed to send reminder after chore completion:', error);
	}
});
